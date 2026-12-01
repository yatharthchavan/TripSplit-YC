export function calculateSettlements(members, expenses) {
  const balances = {};
  members.forEach((m) => (balances[m] = 0));

  expenses.forEach((exp) => {
    const amount = Number(exp.amount) || 0;
    if (amount <= 0) return;

    balances[exp.paidBy] = (balances[exp.paidBy] || 0) + amount;

    if (exp.splitType === 'custom' && exp.customSplits) {
      Object.entries(exp.customSplits).forEach(([person, share]) => {
        balances[person] = (balances[person] || 0) - (Number(share) || 0);
      });
    } else {
      const involved = exp.participants?.length ? exp.participants : members;
      const splitShare = amount / involved.length;
      involved.forEach((person) => {
        balances[person] = (balances[person] || 0) - splitShare;
      });
    }
  });

  const debtors = [];
  const creditors = [];

  Object.entries(balances).forEach(([person, net]) => {
    const rounded = Math.round(net * 100) / 100;
    if (rounded < -0.01) debtors.push({ person, amount: Math.abs(rounded) });
    if (rounded > 0.01) creditors.push({ person, amount: rounded });
  });

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transactions = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const settleAmount = Math.min(debtors[i].amount, creditors[j].amount);
    transactions.push({
      from: debtors[i].person,
      to: creditors[j].person,
      amount: Math.round(settleAmount * 100) / 100,
    });

    debtors[i].amount -= settleAmount;
    creditors[j].amount -= settleAmount;

    if (debtors[i].amount < 0.01) i++;
    if (creditors[j].amount < 0.01) j++;
  }

  return { balances, transactions };
}