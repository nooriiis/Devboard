import { resolve } from "node:path";
import * as cdk from "aws-cdk-lib/core";
import * as rds from "aws-cdk-lib/aws-rds";
import * as ec2 from "aws-cdk-lib/aws-ec2";
import * as apigateway from "aws-cdk-lib/aws-apigatewayv2";
import { HttpIamAuthorizer } from "aws-cdk-lib/aws-apigatewayv2-authorizers";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import { Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { LogGroup, RetentionDays } from "aws-cdk-lib/aws-logs";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import { HttpOrigin, S3BucketOrigin } from "aws-cdk-lib/aws-cloudfront-origins";
import * as s3 from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Private network shared by Lambda and RDS.
    const vpc = new ec2.Vpc(this, "DevboardVpc", {
      maxAzs: 2,
      natGateways: 0,
      subnetConfiguration: [
        {
          name: "isolated",
          subnetType: ec2.SubnetType.PRIVATE_ISOLATED,
        },
      ],
    });

    // PostgreSQL runs in isolated subnets. Its generated password is stored in Secrets Manager.
    const databaseUser = "devboardadmin";
    const database = new rds.DatabaseInstance(this, "DevboardDatabase", {
      engine: rds.DatabaseInstanceEngine.postgres({
        version: rds.PostgresEngineVersion.of("16.15", "16"),
      }),
      vpc,
      vpcSubnets: {
        subnetType: ec2.SubnetType.PRIVATE_ISOLATED,
      },
      publiclyAccessible: false,
      databaseName: "devboard",
      credentials: rds.Credentials.fromGeneratedSecret(databaseUser),
      instanceType: ec2.InstanceType.of(
        ec2.InstanceClass.BURSTABLE3,
        ec2.InstanceSize.MICRO,
      ),
      allocatedStorage: 20,
      storageType: rds.StorageType.GP3,
      storageEncrypted: true,
      // Lab settings allow the database and its data to be deleted with the stack.
      backupRetention: cdk.Duration.days(0),
      deletionProtection: false,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Allow the backend to reach PostgreSQL on its default port.
    const backendSecurityGroup = new ec2.SecurityGroup(this, "BackendSecurityGroup", {
      vpc,
      allowAllOutbound: false,
    });
    database.connections.allowDefaultPortFrom(backendSecurityGroup);

    // Give Lambda a private network path to Secrets Manager.
    const secretsEndpoint = vpc.addInterfaceEndpoint("BackendSecretsEndpoint", {
      service: ec2.InterfaceVpcEndpointAwsService.SECRETS_MANAGER,
      subnets: { subnetType: ec2.SubnetType.PRIVATE_ISOLATED },
      open: false,
    });
    secretsEndpoint.connections.allowDefaultPortFrom(backendSecurityGroup);

    const databaseSecret = database.secret;
    if (!databaseSecret) {
      throw new Error("DevBoard RDS requires a generated database secret.");
    }

    const projectRoot = resolve(__dirname, "../..");
    // Both functions connect to the same private database.
    const databaseLambdaProps = {
      depsLockFilePath: resolve(projectRoot, "package-lock.json"),
      runtime: Runtime.NODEJS_24_X,
      vpc,
      vpcSubnets: { subnetType: ec2.SubnetType.PRIVATE_ISOLATED },
      securityGroups: [backendSecurityGroup],
      memorySize: 256,
      environment: {
        PGHOST: database.dbInstanceEndpointAddress,
        PGPORT: database.dbInstanceEndpointPort,
        PGDATABASE: "devboard",
        PGUSER: databaseUser,
        // Lambda uses the secret ARN to fetch the password at runtime.
        DB_SECRET_ARN: databaseSecret.secretArn,
        NODE_EXTRA_CA_CERTS: "/var/runtime/ca-cert.pem",
      },
    };

    // This Lambda runs the Express app through server/lambda/lambda.js.
    const backend = new NodejsFunction(this, "Backend", {
      ...databaseLambdaProps,
      entry: resolve(projectRoot, "server/lambda/lambda.js"),
      bundling: { bundleAwsSDK: true },
      timeout: cdk.Duration.seconds(15),
      logGroup: new LogGroup(this, "BackendLogs", {
        retention: RetentionDays.TWO_WEEKS,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
      }),
    });
    databaseSecret.grantRead(backend);

    // Invoke this function manually to apply pending database migrations.
    const migration = new NodejsFunction(this, "DatabaseMigration", {
      ...databaseLambdaProps,
      entry: resolve(projectRoot, "server/lambda/migrate.lambda.js"),
      timeout: cdk.Duration.minutes(2),
      logGroup: new LogGroup(this, "DatabaseMigrationLogs", {
        retention: RetentionDays.TWO_WEEKS,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
      }),
      bundling: {
        bundleAwsSDK: true,
        nodeModules: ["node-pg-migrate", "pg"],
        commandHooks: {
          beforeBundling: () => [],
          beforeInstall: () => [],
          // The migration runner loads the original files from the packaged directory.
          afterBundling: (inputDir, outputDir) => [
            `node -e "require('node:fs').cpSync(process.argv[1], process.argv[2], { recursive: true })" "${inputDir}/server/migrations" "${outputDir}/server/migrations"`,
          ],
        },
      },
    });
    databaseSecret.grantRead(migration);
    new cdk.CfnOutput(this, "DatabaseMigrationFunctionName", {
      value: migration.functionName,
    });

    // Keep IAM as the default. Only the demo routes below allow unsigned requests.
    const api = new apigateway.HttpApi(this, "BackendHttpApi", {
      defaultAuthorizer: new HttpIamAuthorizer(),
    });
    const backendIntegration = new HttpLambdaIntegration("BackendIntegration", backend, {
      // One invoke permission for this API also covers routes with a variable ID.
      scopePermissionToRoute: false,
    });
    api.addRoutes({
      path: "/health",
      methods: [apigateway.HttpMethod.GET],
      integration: backendIntegration,
    });
    const demoAuthorizer = new apigateway.HttpNoneAuthorizer();
    for (const path of ["/tasks", "/releases"]) {
      api.addRoutes({
        path,
        methods: [apigateway.HttpMethod.GET, apigateway.HttpMethod.POST],
        integration: backendIntegration,
        authorizer: demoAuthorizer,
      });
      api.addRoutes({
        path: `${path}/{id}`,
        methods: [apigateway.HttpMethod.PUT],
        integration: backendIntegration,
        authorizer: demoAuthorizer,
      });
      api.addRoutes({
        path: `${path}/{id}`,
        methods: [apigateway.HttpMethod.DELETE],
        integration: backendIntegration,
      });
    }
    // Show the deployed health URL in the stack outputs.
    new cdk.CfnOutput(this, "BackendHealthUrl", {
      value: `${api.apiEndpoint}/health`,
    });

    // Store the frontend files in a private bucket.
    const frontendBucket = new s3.Bucket(this, "FrontendBucket", {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
    });

    // Keep /api on the browser URL and remove it before forwarding to Express.
    const stripApiPrefix = new cloudfront.Function(this, "StripApiPrefix", {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`
        function handler(event) {
          var request = event.request;
          request.uri = request.uri.slice(4);
          return request;
        }
      `),
    });
    const apiDomain = cdk.Fn.select(2, cdk.Fn.split("/", api.apiEndpoint));

    // CloudFront serves static files from S3 and forwards API requests separately.
    const frontend = new cloudfront.Distribution(this, "FrontendDistribution", {
      defaultRootObject: "index.html",
      defaultBehavior: {
        origin: S3BucketOrigin.withOriginAccessControl(frontendBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      },
      additionalBehaviors: {
        "/api/*": {
          origin: new HttpOrigin(apiDomain, {
            protocolPolicy: cloudfront.OriginProtocolPolicy.HTTPS_ONLY,
          }),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.HTTPS_ONLY,
          allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          originRequestPolicy: cloudfront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
          functionAssociations: [{
            function: stripApiPrefix,
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          }],
        },
      },
    });

    cdk.Tags.of(frontend).add("Name", "Devboard");

    new cdk.CfnOutput(this, "FrontendBucketName", {
      value: frontendBucket.bucketName,
    });
    new cdk.CfnOutput(this, "FrontendUrl", {
      value: `https://${frontend.distributionDomainName}`,
    });
  }
}
