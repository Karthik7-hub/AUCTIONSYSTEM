/**
 * Utility to generate and print a clean, high-resolution multi-page PDF report
 * using an isolated print iframe to eliminate SPA overflow and dark-mode CSS conflicts.
 */

const getContrastColor = (hexColor) => {
    if (!hexColor || hexColor.charAt(0) !== '#') return '#ffffff';
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#000000' : '#ffffff';
};

const getTeamInitials = (name, logoText) => {
    if (logoText && logoText.trim()) return logoText.trim();
    if (!name) return '';
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return words.map(w => w[0]).join('').toUpperCase().slice(0, 3);
};

export const exportTeamsSquadPDF = (teams = [], tournamentTitle = 'Tournament Auction Report') => {
    if (!teams || teams.length === 0) {
        console.warn('No teams available for PDF export');
        return;
    }

    // Build the isolated printable HTML
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <title>${tournamentTitle}</title>
    <style>
        @page {
            size: A4 portrait;
            margin: 14mm 14mm 14mm 14mm;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background: #ffffff;
            color: #0f172a;
            line-height: 1.4;
            font-size: 13px;
        }

        .pdf-document {
            width: 100%;
        }

        .pdf-team-page {
            page-break-after: always;
            break-after: page;
            padding-bottom: 24px;
        }

        .pdf-team-page:last-child {
            page-break-after: avoid;
            break-after: avoid;
        }

        .pdf-doc-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 10px;
            margin-bottom: 18px;
        }

        .pdf-doc-title {
            font-size: 16px;
            font-weight: 800;
            color: #0f172a;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }

        .pdf-doc-date {
            font-size: 11px;
            color: #64748b;
            font-weight: 500;
        }

        .pdf-team-card {
            display: flex;
            align-items: center;
            justify-content: space-between;
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 16px 20px;
            margin-bottom: 20px;
        }

        .pdf-team-left {
            display: flex;
            align-items: center;
            gap: 14px;
        }

        .pdf-team-logo {
            width: 48px;
            height: 48px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 900;
            font-size: 18px;
            flex-shrink: 0;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }

        .pdf-team-info-name {
            font-size: 20px;
            font-weight: 800;
            color: #0f172a;
            margin-bottom: 2px;
        }

        .pdf-team-info-sub {
            font-size: 12px;
            color: #64748b;
            font-weight: 600;
        }

        .pdf-stats-row {
            display: flex;
            gap: 18px;
            text-align: right;
        }

        .pdf-stat-box {
            display: flex;
            flex-direction: column;
        }

        .pdf-stat-lbl {
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            color: #64748b;
            letter-spacing: 0.05em;
        }

        .pdf-stat-val {
            font-size: 15px;
            font-weight: 800;
            color: #0f172a;
        }

        .pdf-stat-val.spent { color: #2563eb; }
        .pdf-stat-val.rem { color: #16a34a; }

        .pdf-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 4px;
            font-size: 12px;
        }

        .pdf-table th {
            background-color: #f1f5f9;
            color: #334155;
            font-weight: 700;
            text-align: left;
            padding: 10px 14px;
            border-top: 1px solid #cbd5e1;
            border-bottom: 1px solid #cbd5e1;
            text-transform: uppercase;
            font-size: 10px;
            letter-spacing: 0.05em;
        }

        .pdf-table td {
            padding: 10px 14px;
            border-bottom: 1px solid #f1f5f9;
            color: #1e293b;
        }

        .pdf-table tbody tr:nth-child(even) {
            background-color: #fafafa;
        }

        .pdf-player-name {
            font-weight: 700;
            color: #0f172a;
        }

        .pdf-badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 9999px;
            font-size: 10px;
            font-weight: 700;
            background-color: #f1f5f9;
            color: #475569;
            border: 1px solid #e2e8f0;
        }

        .pdf-price {
            font-weight: 800;
            color: #0284c7;
            font-family: monospace;
            font-size: 13px;
        }

        .pdf-empty-state {
            padding: 32px 0;
            text-align: center;
            color: #94a3b8;
            font-style: italic;
            border: 1px dashed #e2e8f0;
            border-radius: 8px;
            margin-top: 8px;
        }
    </style>
</head>
<body>
    <div class="pdf-document">
        ${teams.map((team, idx) => {
            const squad = team.players || team.squad || [];
            const logoColor = team.color || '#3B82F6';
            const contrast = getContrastColor(logoColor);
            const initials = getTeamInitials(team.name, team.logoText);
            const spent = team.spent !== undefined ? team.spent : squad.reduce((acc, p) => acc + (p.soldPrice || 0), 0);
            const budget = team.budget || 10000;
            const remaining = team.remaining !== undefined ? team.remaining : Math.max(0, budget - spent);

            return `
            <div class="pdf-team-page">
                <div class="pdf-doc-header">
                    <div class="pdf-doc-title">${tournamentTitle}</div>
                    <div class="pdf-doc-date">Generated: ${new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}</div>
                </div>

                <div class="pdf-team-card">
                    <div class="pdf-team-left">
                        <div class="pdf-team-logo" style="background-color: ${logoColor}; color: ${contrast};">
                            ${initials}
                        </div>
                        <div>
                            <div class="pdf-team-info-name">${team.name}</div>
                            <div class="pdf-team-info-sub">${squad.length} Players Signed</div>
                        </div>
                    </div>
                    <div class="pdf-stats-row">
                        <div class="pdf-stat-box">
                            <span class="pdf-stat-lbl">Purse</span>
                            <span class="pdf-stat-val">₹${budget}L</span>
                        </div>
                        <div class="pdf-stat-box">
                            <span class="pdf-stat-lbl">Spent</span>
                            <span class="pdf-stat-val spent">₹${spent}L</span>
                        </div>
                        <div class="pdf-stat-box">
                            <span class="pdf-stat-lbl">Remaining</span>
                            <span class="pdf-stat-val rem">₹${remaining}L</span>
                        </div>
                    </div>
                </div>

                ${squad.length > 0 ? `
                <table class="pdf-table">
                    <thead>
                        <tr>
                            <th style="width: 45px;">#</th>
                            <th>Player Name</th>
                            <th>Category</th>
                            <th>Role</th>
                            <th style="text-align: right;">Sold Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${squad.map((p, pIdx) => `
                        <tr>
                            <td style="color: #64748b; font-weight: 700;">#${pIdx + 1}</td>
                            <td class="pdf-player-name">${p.name}</td>
                            <td><span class="pdf-badge">${p.category || 'General'}</span></td>
                            <td><span class="pdf-badge">${p.role || 'Player'}</span></td>
                            <td style="text-align: right;" class="pdf-price">₹${p.soldPrice || p.basePrice || 0}L</td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
                ` : `
                <div class="pdf-empty-state">No players signed to this squad.</div>
                `}
            </div>
            `;
        }).join('')}
    </div>
</body>
</html>
    `;

    // Create an invisible iframe for isolated printing
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(htmlContent);
    doc.close();

    iframe.onload = () => {
        setTimeout(() => {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
            setTimeout(() => {
                document.body.removeChild(iframe);
            }, 2000);
        }, 150);
    };
};
