document.getElementById('calculateBtn').addEventListener('click', function() {
    const P = parseFloat(document.getElementById('initialInvestment').value) || 0;
    const PMT = parseFloat(document.getElementById('monthlyContribution').value) || 0;
    const r = parseFloat(document.getElementById('interestRate').value) / 100 || 0;
    const t = parseFloat(document.getElementById('years').value) || 0;
    const n = parseInt(document.getElementById('compoundingFrequency').value) || 12;

    let balance = P;
    let totalInvested = P;
    const totalMonths = t * 12;
    const tableBody = document.querySelector('#breakdownTable tbody');
    tableBody.innerHTML = '';

    let yearlyInterest = 0;
    for (let m = 1; m <= totalMonths; m++) {
        let startBalance = balance;
        if (n === 12) balance *= (1 + r / 12);
        else if (n === 365) balance *= Math.pow(1 + r / 365, 365 / 12);
        else if (n === 4 && m % 3 === 0) balance *= (1 + r / 4);
        else if (n === 1 && m % 12 === 0) balance *= (1 + r);
        
        yearlyInterest += (balance - startBalance);
        balance += PMT;
        totalInvested += PMT;

        if (m % 12 === 0) {
            addRowToTable(m / 12, totalInvested, yearlyInterest, balance);
            yearlyInterest = 0;
        }
    }

    document.getElementById('totalAmount').innerText = formatCurrency(balance);
    document.getElementById('totalContributions').innerText = formatCurrency(totalInvested);
    document.getElementById('totalInterest').innerText = formatCurrency(balance - totalInvested);
    document.getElementById('results').style.display = 'block';
});

function addRowToTable(year, invested, interest, balance) {
    const row = document.createElement('tr');
    row.innerHTML = `<td>${year}</td><td>${formatCurrency(invested)}</td><td>${formatCurrency(interest)}</td><td>${formatCurrency(balance)}</td>`;
    document.querySelector('#breakdownTable tbody').appendChild(row);
}

function formatCurrency(value) {
    return new Intl.NumberFormat('kk-KZ', { style: 'currency', currency: 'KZT', minimumFractionDigits: 0 }).format(value);
}

document.getElementById('downloadCsvBtn').addEventListener('click', function() {
    let csv = "Жыл,Салынған сома,Пайыз,Қалдық\n";
    document.querySelectorAll('#breakdownTable tbody tr').forEach(row => {
        const data = Array.from(row.querySelectorAll('td')).map(td => `"${td.innerText.replace(/[^\d]/g, '')}"`);
        csv += data.join(',') + "\n";
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'invest_report.csv';
    link.click();
});