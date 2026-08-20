import { describe, it, expect } from 'vitest';
import { parseCSVLine, parseAndValidateCSV } from '../src/domains/auction/utils/csvParser';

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
    });
});
