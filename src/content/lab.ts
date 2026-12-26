/** Each simulation names the real work it comes from. */
export const labs = {
  access: {
    title: "Who may do what",
    file: "access-control.sim",
    story: "At Amazon I introduced role-based access control through a central authorization service, for 40+ teams and 700+ users. Change a permission and see why it no longer needs a redeploy.",
  },
  limiter: {
    title: "Rate limiter",
    file: "rate-limiter.sim",
    story: "At Amazon I added rate limiting and throttling to an internal portal. Send a burst and see what it protects.",
  },
  retention: {
    title: "Data that deletes itself",
    file: "data-retention.sim",
    story: "At Amazon I automated the hard deletion of expired customer data with DynamoDB triggers and AWS Lambda, and corrected a retention timestamp defect that affected millions of profiles.",
  },
  assistant: {
    title: "Ask the data",
    file: "assistant.sim",
    story: "At BISquared I built Feather Ask, an assistant that uses MCP tools to answer questions about business data. See the tools it picks, then take them away.",
  },
  regions: {
    title: "Three regions, one record",
    file: "global-table.sim",
    story: "At Amazon I worked with DynamoDB Global Tables, where copies agree only after a while. Cut a region off, change both sides, then reconnect.",
  },
  retry: {
    title: "The write that hung",
    file: "warehouse-write.sim",
    story: "At BISquared a warehouse write had hung for days until I added timeouts and retries. Run it both ways.",
  },
};
