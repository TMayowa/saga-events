import * as fs from 'fs';
import * as path from 'path';

interface ScrapedEvent {
  title: string;
  startDate: string;
  endDate: string;
  [key: string]: any;
}

interface ScrapedData {
  events: ScrapedEvent[];
}

function addMonthsToDate(dateStr: string, months: number): string {
  const date = new Date(dateStr);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().split('T')[0];
}

async function updateDates() {
  console.log('📅 Updating event dates to be in the future...\n');

  const filePath = path.join(process.cwd(), 'scraped-events.json');
  
  if (!fs.existsSync(filePath)) {
    console.error('❌ Error: scraped-events.json not found');
    process.exit(1);
  }

  let data: ScrapedData;
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    data = JSON.parse(fileContent);
  } catch (error) {
    console.error('❌ Error parsing JSON:', error);
    process.exit(1);
  }

  console.log(`Found ${data.events.length} events\n`);

  // Add 6 months to all dates
  const MONTHS_TO_ADD = 6;

  data.events.forEach((event, index) => {
    const oldStartDate = event.startDate;
    const oldEndDate = event.endDate;

    event.startDate = addMonthsToDate(event.startDate, MONTHS_TO_ADD);
    event.endDate = addMonthsToDate(event.endDate, MONTHS_TO_ADD);

    console.log(`${index + 1}. ${event.title}`);
    console.log(`   ${oldStartDate} → ${event.startDate}`);
  });

  // Write updated data back to file
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');

  console.log(`\n✅ Updated ${data.events.length} events`);
  console.log(`📝 All dates moved forward by ${MONTHS_TO_ADD} months`);
  console.log(`💾 File saved: scraped-events.json\n`);
  console.log('🚀 Now run: npm run import:events\n');
}

updateDates().catch(error => {
  console.error('💥 Error:', error);
  process.exit(1);
});
