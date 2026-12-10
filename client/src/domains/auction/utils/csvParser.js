/**
 * CSV Parser, Escaper & Validator for Tournament Bulk Imports/Exports (Players and Teams)
 */

export const toCsvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

export const parseCSVLine = (line) => {
    const res = [];
    let curr = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === '"') {
            if (inQuotes && line[i + 1] === '"') {
                curr += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (c === ',' && !inQuotes) {
            res.push(curr.trim());
            curr = '';
        } else {
            curr += c;
        }
    }
    res.push(curr.trim());
    return res.map(val => {
        let v = val.trim();
        if (v.startsWith('"') && v.endsWith('"')) {
            v = v.slice(1, -1).trim();
        }
        return v;
    });
};

const getColValue = (rowMap, patterns) => {
    const keys = Object.keys(rowMap);
    for (const pattern of patterns) {
        const found = keys.find(k => pattern.test(k.trim()));
        if (found !== undefined) return rowMap[found];
    }
    return '';
};

const validateOptionalPhotoUrl = (rawUrl) => {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return { valid: true, value: '' };
    if (/^data:/i.test(trimmed)) {
        return { valid: false, error: "Base64 image data not allowed (use image URL)" };
    }
    if (!/^(https?:\/\/|\/)/i.test(trimmed)) {
        return { valid: false, error: "Invalid Photo URL (must start with http://, https://, or /)" };
    }
    return { valid: true, value: trimmed };
};

const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const PHOTO_URL_COL_PATTERNS = [/^captain\s*photo\s*url$/i, /^photo\s*url$/i, /^image\s*url$/i, /^photo$/i, /^image$/i];

export const parseAndValidateCSV = (text, type) => {
    const cleanText = String(text || '').replace(/^\uFEFF/, '');
    const lines = cleanText.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) {
        return {
            parsedRows: [],
            validationErrors: [{ row: 1, error: "CSV file must contain a header row and at least 1 data row." }]
        };
    }

    const rawHeaderLine = parseCSVLine(lines[0]);
    const rows = [];
    const errors = [];
    const seenNames = new Set();

    for (let i = 1; i < lines.length; i++) {
        const rowNumber = i + 1;
        const values = parseCSVLine(lines[i]);
        if (values.every(v => v === '')) continue;

        const rowMap = {};
        rawHeaderLine.forEach((h, idx) => {
            rowMap[h.trim()] = values[idx] !== undefined ? values[idx] : '';
        });

        if (type === 'players') {
            const name = getColValue(rowMap, [/^name$/i, /player\s*name/i, /name/i]);
            const role = getColValue(rowMap, [/^role$/i, /role/i]);
            const category = getColValue(rowMap, [/^category$/i, /^cat$/i, /category/i]);
            const priceStr = getColValue(rowMap, [/^base\s*price$/i, /^baseprice$/i, /^base\s*price\b/i, /^base$/i, /^price$/i]);
            const photoCheck = validateOptionalPhotoUrl(getColValue(rowMap, PHOTO_URL_COL_PATTERNS));
            const basePrice = Number(priceStr);

            let rowError = null;
            if (!name) rowError = "Missing Player Name";
            else if (!role) rowError = "Missing Role";
            else if (!category) rowError = "Missing Category";
            else if (priceStr === '' || isNaN(basePrice) || basePrice < 0) rowError = "Invalid or Missing Base Price";
            else if (!photoCheck.valid) rowError = photoCheck.error;
            else if (seenNames.has(name.toLowerCase())) rowError = `Duplicate Player Name: "${name}"`;

            if (rowError) {
                errors.push({ row: rowNumber, error: rowError, name });
            } else {
                seenNames.add(name.toLowerCase());
                rows.push({
                    rowNumber,
                    name,
                    role,
                    category,
                    basePrice,
                    ...(photoCheck.value ? { photoUrl: photoCheck.value } : {})
                });
            }
        } else {
            // Teams
            const name = getColValue(rowMap, [/^team\s*name$/i, /^team$/i, /^name$/i]);
            const budgetStr = getColValue(rowMap, [/^budget$/i, /^initial\s*budget$/i, /^budget\b/i]);
            const colorStr = getColValue(rowMap, [/^color$/i, /^hex$/i, /^team\s*color$/i]);
            const logoTextStr = getColValue(rowMap, [/^logo\s*text$/i, /^logo$/i, /^initials$/i]);
            const photoCheck = validateOptionalPhotoUrl(getColValue(rowMap, PHOTO_URL_COL_PATTERNS));
            const budget = Number(budgetStr);
            const rawColor = colorStr ? colorStr.trim() : '';
            const hasValidColor = !rawColor || HEX_COLOR_PATTERN.test(rawColor);
            const color = rawColor || '#3B82F6';
            const logoText = logoTextStr && logoTextStr.trim() ? logoTextStr.trim().toUpperCase().slice(0, 3) : '';

            let rowError = null;
            if (!name) rowError = "Missing Team Name";
            else if (budgetStr === '' || isNaN(budget) || budget <= 0) rowError = "Invalid or Missing Budget";
            else if (!hasValidColor) rowError = "Invalid Team Color (use hex format e.g. #3B82F6)";
            else if (!photoCheck.valid) rowError = photoCheck.error;
            else if (seenNames.has(name.toLowerCase())) rowError = `Duplicate Team Name: "${name}"`;

            if (rowError) {
                errors.push({ row: rowNumber, error: rowError, name });
            } else {
                seenNames.add(name.toLowerCase());
                rows.push({
                    rowNumber,
                    name,
                    budget,
                    color,
                    logoText,
                    ...(photoCheck.value ? { photoUrl: photoCheck.value } : {})
                });
            }
        }
    }

    return {
        parsedRows: rows,
        validationErrors: errors
    };
};

export const downloadSampleCSV = (type) => {
    let headers = [];
    let rows = [];
    let fileName = '';

    if (type === 'players') {
        headers = ['Name', 'Role', 'Category', 'Base Price', 'PhotoUrl'];
        rows = [
            ['Player 1', 'Batsman', 'Marquee', '100', ''],
            ['Player 2', 'Bowler', 'Set 1', '50', ''],
            ['Player 3', 'All Rounder', 'Set 1', '50', ''],
            ['Player 4', 'Wicket Keeper', 'Set 2', '20', '']
        ];
        fileName = "players_sample_template.csv";
    } else {
        headers = ['Team Name', 'Budget', 'Color', 'Logo Text', 'PhotoUrl'];
        rows = [
            ['Team Alpha', '10000', '#3B82F6', 'TA', ''],
            ['Team Beta', '10000', '#10B981', 'TB', ''],
            ['Team Gamma', '10000', '#EF4444', 'TG', '']
        ];
        fileName = "teams_sample_template.csv";
    }

    const content = [headers.join(','), ...rows.map(r => r.map(toCsvCell).join(','))].join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};
