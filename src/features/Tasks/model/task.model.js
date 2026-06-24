export const REGION = {
  SEU: "SEU",
  SAS: "SAS",
  SEU_SAS: "SEU & SAS",
};

export const TASK_STATUS = {
  NOT_STARTED: "Not started",
  IN_PROGRESS: "In progress",
  DONE: "Done",
};

export const TEST_STATUS = {
  NOT_TESTED: "Not tested",
  PASSED: "Passed",
  FAILED: "Failed",
};

export const createTask = (data = {}) => ({
  id: crypto.randomUUID(),
  taskNumber: "",
  title: "",
  link: "",
  release: "",
  region: "",
  status: TASK_STATUS.NOT_STARTED,
  testStatus: TEST_STATUS.NOT_TESTED,
  dateTested: "",
  comment: "",
  ...data,
});
