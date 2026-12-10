import { describe, it, expect } from 'vitest';
import { parseCSVLine, parseAndValidateCSV, toCsvCell } from '../src/domains/auction/utils/csvParser';

describe('csvParser', () => {
    describe('parseCSVLine', () => {
        it('parses standard comma-separated values', () => {
            const line = 'Virat Kohli,Batsman,Marquee,200';
            expect(parseCSVLine(line)).toEqual(['Virat Kohli', 'Batsman', 'Marquee', '200']);
        });

        it('handles quoted values containing commas', () => {
            const line = '"Kohli, Virat",Batsman,Marquee,200';
            expect(parseCSVLine(line)).toEqual(['Kohli, Virat', 'Batsman', 'Marquee', '200']);
        });

        it('handles escaped quotes inside quotes', () => {
            const line = '"Team ""Super"" Kings",1000,#FFFF00,CSK';
            expect(parseCSVLine(line)).toEqual(['Team "Super" Kings', '1000', '#FFFF00', 'CSK']);
        });
    });

    describe('parseAndValidateCSV - Players', () => {
        it('parses valid player rows correctly', () => {
            const csvText = `Name,Role,Category,Base Price
Rohit Sharma,Batsman,Marquee,200
Jasprit Bumrah,Bowler,Set 1,150`;

            const result = parseAndValidateCSV(csvText, 'players');
            expect(result.validationErrors).toHaveLength(0);
            expect(result.parsedRows).toHaveLength(2);
            expect(result.parsedRows[0]).toMatchObject({
                name: 'Rohit Sharma',
                role: 'Batsman',
                category: 'Marquee',
                basePrice: 200
            });
        });

        it('flags validation errors for missing names or invalid prices', () => {
            const csvText = `Name,Role,Category,Base Price
,Batsman,Marquee,200
KL Rahul,Batsman,Set 1,-50`;

            const result = parseAndValidateCSV(csvText, 'players');
            expect(result.validationErrors.length).toBeGreaterThan(0);
        });

        it('parses optional PhotoUrl values and rejects base64 data URIs', () => {
            const csvText = `Name,Role,Category,Base Price,PhotoUrl
Virat Kohli,Batsman,Marquee,200,https://example.com/players/virat.jpg
MS Dhoni,Wicketkeeper,Set 1,150,
Bad Photo,Bowler,Set 1,100,data:image/png;base64,iVBORw0KGgo=`;

            const result = parseAndValidateCSV(csvText, 'players');
            expect(result.parsedRows).toHaveLength(2);
            expect(result.parsedRows[0].photoUrl).toBe('https://example.com/players/virat.jpg');
            expect(result.parsedRows[1].photoUrl).toBeUndefined();
            expect(result.validationErrors.some((e) => /base64/i.test(e.error))).toBe(true);
        });

        it('normalizes Google Drive photo links and blocks base64 data URIs via PlayerPhoto helpers', async () => {
            const {
                isBase64ImageUrl,
                extractGoogleDriveFileId,
                getPlayerPhotoCandidates
            } = await import('../src/domains/players/components/PlayerPhoto/PlayerPhoto.jsx');

            const sampleId = 'TEST_DRIVE_FILE_ID';
            expect(isBase64ImageUrl('data:image/png;base64,abc')).toBe(true);
            expect(isBase64ImageUrl(`https://drive.google.com/open?id=${sampleId}`)).toBe(false);

            expect(extractGoogleDriveFileId(`https://drive.google.com/open?id=${sampleId}`)).toBe(sampleId);
            expect(extractGoogleDriveFileId(`https://drive.google.com/file/d/${sampleId}/view?usp=sharing`)).toBe(sampleId);

            expect(getPlayerPhotoCandidates(`https://drive.google.com/open?id=${sampleId}`)).toEqual([
                `https://drive.google.com/thumbnail?id=${sampleId}&sz=w1000`,
                `https://lh3.googleusercontent.com/d/${sampleId}`
            ]);
            expect(getPlayerPhotoCandidates('https://example.com/player.png')).toEqual([
                'https://example.com/player.png'
            ]);
            expect(getPlayerPhotoCandidates('data:image/png;base64,abc')).toEqual([]);
        });

        it('stores and expires resolved photo candidates in the timed client cache', async () => {
            const {
                getPhotoCacheKey,
                setCachedPhotoSuccess,
                setCachedPhotoFailure,
                getCachedPhotoEntry,
                clearPhotoTimedCache
            } = await import('../src/domains/players/components/PlayerPhoto/PlayerPhoto.jsx');

            clearPhotoTimedCache();
            const captainUrl = 'https://example.com/captain-1.jpg';
            const now = 1_000_000;

            setCachedPhotoSuccess(captainUrl, captainUrl, 60_000, now);
            expect(getCachedPhotoEntry(captainUrl, now + 30_000)).toMatchObject({
                status: 'loaded',
                resolvedSrc: captainUrl
            });
            expect(getCachedPhotoEntry(captainUrl, now + 60_001)).toBeNull();

            // Same Google Drive file shared across different URL formats maps to one cache key
            const openUrl = 'https://drive.google.com/open?id=SHARED_DRIVE_ID';
            const viewUrl = 'https://drive.google.com/file/d/SHARED_DRIVE_ID/view?usp=sharing';
            const thumbSrc = 'https://drive.google.com/thumbnail?id=SHARED_DRIVE_ID&sz=w1000';
            expect(getPhotoCacheKey(openUrl)).toBe(getPhotoCacheKey(viewUrl));
            setCachedPhotoSuccess(openUrl, thumbSrc, 60_000, now);
            expect(getCachedPhotoEntry(viewUrl, now + 10_000)?.resolvedSrc).toBe(thumbSrc);

            setCachedPhotoFailure('https://example.com/broken.jpg', 15_000, now);
            expect(getCachedPhotoEntry('https://example.com/broken.jpg', now + 5_000)?.status).toBe('error');
            expect(getCachedPhotoEntry('https://example.com/broken.jpg', now + 15_001)).toBeNull();
            clearPhotoTimedCache();
        });

        it('re-imports exported player headers (Base Price (Lakhs) & PhotoUrl) and rejects invalid non-http URLs', () => {
            const csvText = `\uFEFFName,Role,Category,Base Price (Lakhs),Status,Sold To Team,Sold Price (Lakhs),PhotoUrl
"Shubman Gill","Batsman","Marquee",150,OPEN,"",0,"https://example.com/players/shubman.jpg"
"Bad Url Player","Bowler","Set 1",50,OPEN,"",0,"ftp://invalid-url"`;

            const result = parseAndValidateCSV(csvText, 'players');
            expect(result.parsedRows).toHaveLength(1);
            expect(result.parsedRows[0]).toMatchObject({
                name: 'Shubman Gill',
                basePrice: 150,
                photoUrl: 'https://example.com/players/shubman.jpg'
            });
            expect(result.validationErrors).toHaveLength(1);
            expect(result.validationErrors[0].error).toMatch(/Invalid Photo URL/i);
        });

        it('round-trips escaped custom roles and categories containing commas while preserving original row numbers', () => {
            const csvText = [
                'Name,Role,Category,BasePrice,PhotoUrl',
                `${toCsvCell('Bad Row')},${toCsvCell('Batsman')},${toCsvCell('Set 1')},-5,""`,
                `${toCsvCell('Player With Comma Role')},${toCsvCell('All-Rounder, Fast')},${toCsvCell('Set 1, Tier A')},0,${toCsvCell('https://example.com/p.jpg')}`
            ].join('\n');

            const result = parseAndValidateCSV(csvText, 'players');
            expect(result.validationErrors).toHaveLength(1);
            expect(result.validationErrors[0].row).toBe(2);
            expect(result.parsedRows).toHaveLength(1);
            expect(result.parsedRows[0]).toMatchObject({
                rowNumber: 3,
                name: 'Player With Comma Role',
                role: 'All-Rounder, Fast',
                category: 'Set 1, Tier A',
                basePrice: 0,
                photoUrl: 'https://example.com/p.jpg'
            });
        });
    });

    describe('parseAndValidateCSV - Teams', () => {
        it('parses valid team rows correctly', () => {
            const csvText = `Team Name,Budget,Color,Logo Text
Chennai Super Kings,1000,#FFFF00,CSK
Mumbai Indians,1000,#004BA0,MI`;

            const result = parseAndValidateCSV(csvText, 'teams');
            expect(result.validationErrors).toHaveLength(0);
            expect(result.parsedRows).toHaveLength(2);
            expect(result.parsedRows[0]).toMatchObject({
                name: 'Chennai Super Kings',
                budget: 1000,
                color: '#FFFF00',
                logoText: 'CSK'
            });
        });

        it('normalizes logoText to 3 uppercase chars and rejects invalid hex colors', () => {
            const csvText = `Team Name,Budget,Color,LogoText,PhotoUrl
Royal Warriors,1500,#0f8, rwxyz ,
Invalid Color Team,1500,blue,ICT,`;

            const result = parseAndValidateCSV(csvText, 'teams');
            expect(result.parsedRows).toHaveLength(1);
            expect(result.parsedRows[0]).toMatchObject({
                name: 'Royal Warriors',
                budget: 1500,
                color: '#0f8',
                logoText: 'RWX'
            });
            expect(result.validationErrors).toHaveLength(1);
            expect(result.validationErrors[0].error).toMatch(/hex/i);
        });

        it('parses optional Captain PhotoUrl and rejects Base64 values for teams', () => {
            const csvText = `Team Name,Budget (Lakhs),Color,Logo Text,PhotoUrl
Team Karthik,1000,#3B82F6,TK,https://example.com/captains/karthik.jpg
Bad Team,1000,#EF4444,BT,data:image/png;base64,iVBORw0KGgo=`;

            const result = parseAndValidateCSV(csvText, 'teams');
            expect(result.parsedRows).toHaveLength(1);
            expect(result.parsedRows[0]).toMatchObject({
                name: 'Team Karthik',
                budget: 1000,
                photoUrl: 'https://example.com/captains/karthik.jpg'
            });
            expect(result.validationErrors).toHaveLength(1);
            expect(result.validationErrors[0].error).toMatch(/Base64/i);
        });
    });
});
