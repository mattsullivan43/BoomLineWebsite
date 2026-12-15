import SolutionPage, { type SolutionContent } from '../../components/SolutionPage'

// Targets "crane dispatch software" (+ crane scheduling software, crane
// dispatch board). Dispatch is a board, not drag-and-drop; one dispatch
// reaches employees AND outside trucking — keep copy to those facts.
const content: SolutionContent = {

  h1: 'Crane dispatch software built for',
  h1Accent: 'Crane Companies.',
  intro: [
    'Boomline is crane dispatch software with one board for the whole day. See who’s available, assigned, or off across your crews, cranes, and job sites — then push the dispatch to every employee and outside trucking partner at once.',
    'Built with trusted field experts, for crane companies. Not bolted onto generic field-service tools.',
  ],
  showcase: true,
  features: {

    heading: 'Everything crane dispatch needs, on one board.',
    intro: 'The board, the calendar, and the dispatch — in one place, built around how a crane company actually schedules work.',
    items: [
      {
        title: 'One board for the day',
        body: 'See crews, cranes, and job sites at a glance. Make scheduled adjustments with ease.',
      },
      {
        title: 'Dispatch everyone at once',
        body: 'Push the day’s dispatch to every employee and outside trucking partner with the click of a button. No phone tree, no group texts.',
      },
      {
        title: 'Outside trucking included',
        body: 'Track third-party trucking and outside employees alongside your own crews, so managed jobs don’t fall through the cracks.',
      },
      {
        title: 'Jobs calendar and list',
        body: 'Calendar and list views. Multi-day jobs, multi-crane jobs, job-site notes — all linked to a customer record.',
      },
      {
        title: 'Unscheduled jobs',
        body: 'The pipeline of work that isn’t on the calendar yet. Quote it, schedule it, lose nothing.',
      },
      {
        title: 'Time off on the board',
        body: 'Time off is requested, approved, and shown on the dispatch board, so you don’t double-book an operator who’s out.',
      },
      {
        title: 'Job-site details',
        body: 'Address, contact, lift specs, access notes. Everything the operator needs before showing up.',
      },
      {
        title: 'Quotes to jobs',
        body: 'Build quotes from rate tables, send the PDF to the customer, and convert it to a job when it’s won.',
      },
    ],
  },
  steps: {

    heading: 'How crane dispatch and scheduling works in Boomline.',
    items: [
      {
        title: 'Get the job on the books',
        body: 'Quote it from your rate tables or add it to the calendar. Work that isn’t scheduled yet waits in Unscheduled Jobs.',
      },
      {
        title: 'Build the day on the board',
        body: 'See who’s available, assigned, or off. Put the right crane and crew on each job, with time off already showing.',
      },
      {
        title: 'Send the dispatch',
        body: 'Push it to every employee and outside trucking partner at once with the click of a button.',
      },
      {
        title: 'Run the day',
        body: 'Crews see their jobs from any device — phone, tablet, or desktop. When the schedule changes, adjust it on the board.',
      },
    ],
  },
  comparison: {

    heading: 'Whiteboards and generic software weren’t built for crane dispatch.',
    intro: [
      'Most crane companies dispatch from a whiteboard, a spreadsheet, and a lot of phone calls — or from field-service software built for plumbers and HVAC crews.',
      'Neither properly covers the complexity of scheduling a crane rental company: multi-crane jobs, lift specs, outside trucking, operator time off, and equipment that has to be ready before it rolls.',
    ],
    columns: ['Whiteboard & phone calls', 'Boomline'],
    rows: [
      {
        label: 'Who’s available',
        before: 'Ask around the yard',
        after: 'Available, assigned, or off — on one board',
      },
      {
        label: 'Sending the dispatch',
        before: 'Call or text each person',
        after: 'Every employee and outside trucking partner at once',
      },
      {
        label: 'Outside trucking',
        before: 'Separate calls to each company',
        after: 'Included in the same dispatch',
      },
      {
        label: 'Time off',
        before: 'Hope someone remembers',
        after: 'Shown on the dispatch board',
      },
      {
        label: 'Job-site details',
        before: 'Buried in texts and voicemails',
        after: 'Address, contact, lift specs, access notes on the job',
      },
      {
        label: 'Work not scheduled yet',
        before: 'Sticky notes and memory',
        after: 'Unscheduled Jobs pipeline',
      },
    ],
  },
  // Competitor comparison. Every cell is taken from the vendor's own public
  // website (reviewed December 2026). Re-verify against these pages before
  // editing; "Not stated" means it was not found on the pages listed.
  //
  // Fleet Cost & Care:
  //   https://www.fleetcostcare.com/
  //   https://www.fleetcostcare.com/crane-management/
  //   https://www.fleetcostcare.com/fleet-management-software/
  //   https://www.fleetcostcare.com/fleet-management-software/nexgen/
  //   https://www.fleetcostcare.com/cloud/
  //   https://www.fleetcostcare.com/integrations/
  // Ribbiot:
  //   https://www.ribbiot.com/industries/crane-services
  //   https://www.ribbiot.com/solutions
  // Visual Dispatch:
  //   https://www.rapidworks.com/
  //   https://www.rapidworks.com/product/visual-dispatch
  //   https://www.rapidworks.com/industries/crane-rental
  //   https://www.visualdispatch.com/feature-overview
  competitors: {
    heading: 'How Boomline compares',
    intro: 'A side-by-side look at what each product says it offers, taken from each company’s own website.',
    columns: ['Boomline', 'Fleet Cost & Care', 'Ribbiot', 'Visual Dispatch'],
    rows: [
      {
        label: 'Built for crane rental',
        cells: [
          'Purpose-built crane rental software',
          'Crane rental management software, plus other heavy equipment rental',
          'Crane services is one of several trades it serves',
          'Crane rental software; RapidWorks also serves other heavy-equipment trades',
        ],
      },
      {
        label: 'Dispatch & scheduling',
        cells: [
          'Daily dispatch board and jobs calendar; send the dispatch to employees and outside trucking partners at once',
          'Job and workforce scheduling; schedule equipment and employees',
          'Scheduling and dispatch board (Command)',
          'Visual schedule; two-click dispatch of cranes, support equipment and people',
        ],
      },
      {
        label: 'Field tickets & timesheets',
        cells: [
          'Digital field tickets with first and second signatures; weekly timesheets',
          'Digital job tickets, labor capture and signatures (Atom)',
          'Tickets and timecards submitted from the phone (Capture)',
          'Electronic job tickets with e-signatures and digital timecards',
        ],
      },
      {
        label: 'Inspections',
        cells: [
          'Daily and monthly inspections from the device, saved as a PDF',
          'Safety checklists and inspections in the Atom app',
          'Inspection forms in the mobile app (Capture)',
          'RapidWorks lists DVIRs and customizable inspection checklists',
        ],
      },
      {
        label: 'Maintenance & work orders',
        cells: [
          'Service intervals by hours, miles or days; work orders',
          'Work orders and preventive maintenance, with due-soon notifications',
          'Not stated',
          'Work orders, service tasks and maintenance planning (Rapid Fleet)',
        ],
      },
      {
        label: 'Operator certifications',
        cells: [
          'Certifications, medical cards and training records, with expiry alerts',
          'Certification tracking, coming-due reports and scheduling warnings',
          'Certification tracking with automatic alerts',
          'RapidWorks: digital operator certification records with update notices',
        ],
      },
      {
        label: 'Invoicing',
        cells: [
          'Invoices generated from job data; sent/paid tracking and A/R aging',
          'Invoicing with line items from every phase of a job',
          'Invoice-ready records from approved time and signed tickets (Secure)',
          'Invoices generated from the schedule; batch sending',
        ],
      },
      {
        label: 'Accounting integration',
        cells: [
          'Two-way QuickBooks sync for customers, items, invoices and payments',
          'Integrates with many leading accounting systems (QuickBooks not named)',
          'Invoice-ready records, or a direct connection where one exists (QuickBooks not named)',
          'Export to your accounting system or ERP via REST API or file transfer (QuickBooks not named)',
        ],
      },
      {
        label: 'Mobile app',
        cells: [
          'iOS app and web; Android in beta',
          'Atom app for smartphone and tablet',
          'Mobile app, works offline',
          'Rapid-on-the-GO mobile app',
        ],
      },
      {
        label: 'AI & voice',
        cells: [
          'Voice AI and an AI business analyst',
          'Not stated',
          'AI (Intel) that drafts from field submissions; some features still in build',
          'Not stated',
        ],
      },
      {
        label: 'GPS tracking',
        cells: [
          'In development',
          'Integrates with GPS providers',
          'GPS and cellular trackers, or your existing telematics',
          'Not stated',
        ],
      },
      {
        label: 'Start small, add modules',
        cells: [
          'Start small or run the full platform; features switched on as you’re ready',
          'Not stated',
          'Start with one workflow and add the next',
          'Not stated',
        ],
      },
      {
        label: 'Onboarding',
        cells: [
          'Start with what you need today and switch features on as you’re ready',
          'Implementation manager with remote and on-site training; timing varies',
          'About 9 weeks for a full platform in one location; 4 to 5 for one workflow',
          'Not stated',
        ],
      },
    ],
    note: 'Based on each company’s public website as of December 2026. “Not stated” means we did not find it on their site, not that it is unavailable. Features change, so check each vendor for current details.',
  },
  related: {

    heading: 'Connected to the rest of your operation.',
    items: [
      {
        title: 'Crane maintenance',
        body: 'Maintenance intervals, work orders, and a full record for every crane.',
        to: '/crane-maintenance-software',
      },
      {
        title: 'Operator certifications',
        body: 'Medical cards, training records, and certifications. Alerts before anything expires.',
        to: '/crane-certification-tracking',
      },
      {
        title: 'Field tickets',
        body: 'Live digital job tickets with signatures, linked to the job for billing.',
        to: '/crane-field-ticket-software',

      },
      {
        title: 'Crane inspections',
        body: 'Daily and monthly inspections, tracked in the field and converted to a PDF document.',
        to: '/crane-inspection-software',
      },
    ],
  },
  faqs: [
    {
      q: 'What is crane dispatch software?',
      a: 'Crane dispatch software schedules cranes, operators, and crews to jobs and sends each person their assignments. Boomline does it from one board built for crane companies, including multi-crane jobs, job-site details, and outside trucking.',
    },
    {
      q: 'Is Boomline crane scheduling software too?',
      a: 'Yes. Boomline is crane scheduling and dispatch software in one. Schedule cranes, operators, and crews on the jobs calendar and the dispatch board, then send the dispatch to everyone at once.',
    },
    {
      q: 'Can Boomline dispatch outside trucking companies?',
      a: 'Yes. One dispatch goes to every employee and outside trucking partner at once, and outside trucking is tracked alongside your own crews.',
    },
    {
      q: 'How does Boomline handle operator time off?',
      a: 'Employees request time off, managers approve it, and it shows on the dispatch board so you don’t double-book.',
    },
    {
      q: 'Can Boomline handle multi-crane jobs and lift details?',
      a: 'Yes. Jobs can span multiple days and multiple cranes, and each job carries the address, contact, lift specs and access notes the operator needs before showing up.',
    },
    {
      q: 'Can I turn a quote into a scheduled job?',
      a: 'Yes. Build the quote from your rate tables, send the PDF to the customer, and convert it to a job when it’s won. Work that isn’t on the calendar yet waits in Unscheduled Jobs.',
    },
    {
      q: 'What devices does Boomline work on?',
      a: 'Boomline runs on iOS and the web, with Android in beta, so dispatchers and crews can use a phone, tablet, or desktop.',
    },
    {
      q: 'How is Boomline different from other crane dispatch software?',
      a: 'Boomline is built with trusted field experts, for crane companies, and you can start with dispatch and turn on maintenance, inspections, certifications, field tickets and billing later.',
    },
  ],
  cta: {
    heading: 'See the dispatch board in action.',
    body: 'Book a platform walkthrough. We’ll show you Boomline running on a real crane company’s data.',
  },
}

export default function CraneDispatchSoftware() {
  return <SolutionPage content={content} />
}
