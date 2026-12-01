export function downloadTripCSV(trip, transactions) {
  const headers = ['Date', 'Title', 'Category', 'Incident', 'Paid By', 'Amount', 'Split Among', 'Notes'];
  const rows = trip.expenses.map((e) => [
    new Date(e.date).toLocaleDateString(),
    `"${e.title.replace(/"/g, '""')}"`,
    e.category,
    e.isIncident ? 'YES' : 'No',
    e.paidBy,
    e.amount,
    `"${(e.participants || []).join(', ')}"`,
    `"${(e.notes || '').replace(/"/g, '""')}"`,
  ]);

  rows.push([]);
  rows.push(['SETTLEMENT SUMMARY']);
  transactions.forEach((t) => {
    rows.push([`${t.from} pays ${t.to}`, t.amount]);
  });

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${trip.tripName.toLowerCase().replace(/\s+/g, '_')}_report.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function formatWhatsAppSummary(trip, transactions) {
  const total = trip.expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const incidents = trip.expenses.filter((e) => e.isIncident);

  const lines = [
    `*${trip.tripName} - Expense Report*`,
    `Total Trip Spend: ₹${total.toFixed(2)}`,
    ``,
    `*Expenses:*`,
    ...trip.expenses.map(
      (e) => `• ${e.title}: ₹${e.amount} (Paid by ${e.paidBy})${e.isIncident ? ' [INCIDENT]' : ''}`
    ),
    ``,
    `*Settlements (Who Pays Whom):*`,
    ...(transactions.length
      ? transactions.map((t) => `• ${t.from} → ${t.to}: ₹${t.amount}`)
      : ['• All settled up!']),
  ];

  if (incidents.length) {
    lines.push('', `*Incidents Logged:*`);
    incidents.forEach((inc) => lines.push(`• ${inc.title}: ${inc.notes || 'No details'}`));
  }

  lines.push('', `_Generated via TripSplit YC_`);

  return lines.join('\n');
}