with open('public/app.js', encoding='utf-8') as f:
    lines = f.readlines()

NEW_LINES = [
    'function findBudget(){\n',
    "  const budget = parseInt(document.getElementById('budgetInput').value);\n",
    "  if(!budget || budget < 1000){ showToast('Valid budget daalo','error'); return; }\n",
    "  document.getElementById('budgetResults').classList.remove('hidden');\n",
    '  showBudgetResults(budget, budgetTab);\n',
    '}\n',
    'function showBudgetResults(budget, cat){\n',
    '  // Filter: valid category, valid positive price, within budget\n',
    '  // Skip suspiciously cheap devices (< 10% of budget) when budget >= 5000\n',
    '  const res = ALL.filter(d=>{\n',
    '    if(d.category !== cat) return false;\n',
    '    if(!d.price || d.price <= 0 || isNaN(d.price)) return false;\n',
    '    if(budget >= 5000 && d.price < budget * 0.1) return false;\n',
    '    return d.price <= budget;\n',
    '  }).sort((a,b)=>{\n',
    '    const diff = b.valueScore - a.valueScore;\n',
    '    if(Math.abs(diff) > 5) return diff;\n',
    '    return b.price - a.price; // tiebreak: prefer higher priced (more features used)\n',
    '  }).slice(0, 12);\n',
    '\n',
    '  // Stretch picks: up to 15% above budget\n',
    '  const stretch = ALL.filter(d=>{\n',
    '    if(d.category !== cat || !d.price || d.price <= 0) return false;\n',
    '    return d.price > budget && d.price <= Math.round(budget * 1.15);\n',
    '  }).sort((a,b)=>b.valueScore - a.valueScore).slice(0, 3);\n',
    '\n',
    "  const grid = document.getElementById('budgetGrid');\n",
    '  if(!res.length){\n',
    '    grid.innerHTML = `<div class="empty-state"><h3>No devices found under \u20b9${budget.toLocaleString("en-IN")}</h3><p>Try a higher budget</p></div>`;\n',
    '  } else {\n',
    '    let html = `<div style="grid-column:1/-1;margin-bottom:4px"><p style="color:var(--text2);font-size:13px;font-weight:600">${res.length} best devices under \u20b9${budget.toLocaleString("en-IN")} \u2014 sorted by best value</p></div>`;\n',
    '    html += res.map(deviceCard).join("");\n',
    '    if(stretch.length){\n',
    '      html += `<div style="grid-column:1/-1;margin:24px 0 8px;padding:12px 16px;background:rgba(99,102,241,.08);border-radius:10px;border:1px dashed rgba(99,102,241,.35)"><p style="color:var(--accent);font-size:13px;font-weight:700;margin:0">\u2b06\ufe0f Worth stretching slightly? Top picks just above \u20b9${budget.toLocaleString("en-IN")}</p></div>`;\n',
    '      html += stretch.map(deviceCard).join("");\n',
    '    }\n',
    '    grid.innerHTML = html;\n',
    '  }\n',
    "  document.getElementById('budgetAIResponse').textContent = 'Click \"Get AI Recommendation\" to see AI\\'s pick';\n",
    '}\n',
    'async function getBudgetAI(){\n',
    "  const budget = parseInt(document.getElementById('budgetInput').value);\n",
    '  if(!budget) return;\n',
    '  const res = ALL.filter(d=>\n',
    '    d.category === budgetTab &&\n',
    '    d.price > 0 && d.price <= budget &&\n',
    '    (budget < 5000 || d.price >= budget * 0.1)\n',
    '  ).sort((a,b)=>b.valueScore - a.valueScore).slice(0, 5);\n',
    "  const resp = document.getElementById('budgetAIResponse');\n",
    '  resp.innerHTML = \'<div class="ai-loading"><div class="ai-dot"></div><div class="ai-dot"></div><div class="ai-dot"></div><span>Thinking...</span></div>\';\n',
    "  const answer = await AI.budgetRecommend(res, budget, budgetTab==='mobile'?'Mobile':'Laptop');\n",
    '  resp.textContent = answer;\n',
    '}\n',
]

# Replace lines 380-399 (0-indexed 379-398, inclusive)
lines[379:399] = NEW_LINES

with open('public/app.js', 'w', encoding='utf-8') as f:
    f.writelines(lines)

print(f"Done! app.js now has {len(lines)} lines")
print("Budget functions replaced successfully!")
