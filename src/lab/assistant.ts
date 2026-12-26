/** An assistant that may only use tools. The tools really run on the small table below. */
export const orders = [
  { id: 101, customer: "Asha", city: "Chennai", total: 4200, paid: true },
  { id: 102, customer: "Ravi", city: "Pune", total: 1850, paid: false },
  { id: 103, customer: "Meera", city: "Chennai", total: 960, paid: true },
  { id: 104, customer: "John", city: "Pune", total: 7300, paid: false },
  { id: 105, customer: "Fatima", city: "Delhi", total: 2600, paid: true },
];
type Order = (typeof orders)[number];

const find = (filter: Partial<Order>) =>
  orders.filter((order) => Object.entries(filter).every(([key, value]) => order[key as keyof Order] === value));

export interface Step {
  call: string;
  result: string;
}
export interface Answer {
  steps: Step[];
  text: string;
}

const filterText = (filter: Partial<Order>) =>
  Object.entries(filter)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join(", ");

const findStep = (filter: Partial<Order>, rows: Order[]): Step => ({
  call: `find_orders({ ${filterText(filter)} })`,
  result: rows.map((row) => `#${row.id} ${row.customer} ${row.total}`).join(", "),
});

const sum = (rows: Order[]) => rows.reduce((total, row) => total + row.total, 0);

export const questions: { text: string; answer: () => Answer }[] = [
  {
    text: "How much money is still unpaid?",
    answer: () => {
      const rows = find({ paid: false });
      return {
        steps: [findStep({ paid: false }, rows), { call: `add_up([${rows.map((row) => row.total).join(", ")}])`, result: String(sum(rows)) }],
        text: `${sum(rows)} is unpaid, in ${rows.length} orders.`,
      };
    },
  },
  {
    text: "Who placed the largest order?",
    answer: () => {
      const top = [...orders].sort((a, b) => b.total - a.total)[0];
      return {
        steps: [{ call: `top_orders({ by: "total", limit: 1 })`, result: `#${top.id} ${top.customer} ${top.total}` }],
        text: `${top.customer}, with order ${top.id} for ${top.total}.`,
      };
    },
  },
  {
    text: "How many orders came from Chennai?",
    answer: () => {
      const rows = find({ city: "Chennai" });
      return { steps: [findStep({ city: "Chennai" }, rows)], text: `${rows.length} orders, from ${rows.map((row) => row.customer).join(" and ")}.` };
    },
  },
];

export const WITHOUT_TOOLS = "I can't see your orders, so any number I gave you would be a guess.";
