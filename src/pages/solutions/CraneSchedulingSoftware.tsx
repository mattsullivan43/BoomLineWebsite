import SolutionPage, { type SolutionContent } from '../../components/SolutionPage'

// Targets "crane scheduling software" (+ crane crew scheduling, crane job
// scheduling, mobile-friendly crane scheduling). Copy sticks to scheduling
// facts already on /crane-dispatch-software, /features and /crane-rental-software.
// The board is a board, not drag-and-drop. Service pages are linked only from
// the footer legal row, so this page has no body links to them.
const content: SolutionContent = {
  name: 'Crane Scheduling Software',
  h1: 'Crane scheduling software for',
  h1Accent: 'Crane Companies.',
  intro: [
    'Boomline is crane scheduling software for crane rental companies. Schedule cranes, operators and crews on one dispatch board and a jobs calendar, keep work that isn’t booked yet in Unscheduled Jobs, and send the day’s schedule to every employee and outside trucking partner at once.',
    'Built with trusted field experts, for crane companies. Crews see their schedule on a phone, tablet or desktop, and Boomline AI can dispatch crews for you, with nothing changed until you confirm.',
  ],
  showcase: { pane: 'calendar' },
  features: {
    heading: 'Everything crane crew scheduling and job scheduling needs',
    intro: 'The board, the jobs calendar and the dispatch, built around how a crane company actually schedules work.',
    items: [
      {
        title: 'One board for the day',
        body: 'See crews, cranes and job sites at a glance, and see who’s available, assigned or off. Make scheduled adjustments with ease.',
      },
      {
        title: 'Jobs calendar and list',
        body: 'Calendar and list views for crane job scheduling. Multi-day jobs, multi-crane jobs and job-site notes, all linked to a customer record.',
      },
      {
        title: 'Unscheduled jobs',
        body: 'The pipeline of work that isn’t on the calendar yet. Quote it, schedule it, lose nothing.',
      },
      {
        title: 'Time off on the board',
        body: 'Time off is requested, approved and shown on the dispatch board, so you don’t double-book an operator who’s out.',
      },
      {
        title: 'Crane crew scheduling across employees and outside trucking',
        body: 'Track third-party trucking and outside employees alongside your own crews, so managed jobs don’t fall through the cracks.',
      },
      {
        title: 'Send the schedule to everyone at once',
        body: 'Push the day’s dispatch to every employee and outside trucking partner with the click of a button. No phone tree, no group texts.',
      },
      {
        title: 'Job-site details on every job',
        body: 'Address, contact, lift specs and access notes. Everything the operator needs before showing up.',
      },
      {
        title: 'Quotes to scheduled jobs',
        body: 'Build quotes from rate tables, send the PDF to the customer, and convert it to a job when it’s won.',
      },
    ],
  },
  steps: {
    heading: 'How crane scheduling works in Boomline',
    items: [
      {
        title: 'Get the job on the books',
        body: 'Quote it from your rate tables or add it to the calendar. Work that isn’t scheduled yet waits in Unscheduled Jobs.',
      },
      {
        title: 'Schedule cranes and crews',
        body: 'See who’s available, assigned or off. Put the right crane and crew on each job, with approved time off already showing on the board.',
      },
      {
        title: 'Send the day’s schedule',
        body: 'Push it to every employee and outside trucking partner at once with the click of a button.',
      },
      {
        title: 'Adjust as the day changes',
        body: 'Crews see their jobs on a phone, tablet or desktop. When the schedule changes, adjust it on the board.',
      },
    ],
  },
  whySwitch: {
    heading: 'Mobile-friendly crane scheduling for crews in the field',
    intro: 'Crane scheduling doesn’t stop at the dispatcher’s desk. Boomline runs on iOS, Android and the web, so the office and the crews work from the same schedule.',
    items: [
      {
        title: 'Crews see their schedule anywhere',
        body: 'Operators and employees see their jobs and daily schedule on a phone, tablet or desktop.',
      },
      {
        title: 'Voice AI for schedule changes',
        body: 'Talk to Boomline on phone or desktop to update jobs, dispatch crews or log a note out loud. The AI writes it into the right record. Turn it off if you don’t want it.',
      },
      {
        title: 'Boomline AI does the scheduling legwork',
        body: 'Boomline AI dispatches crews, opens work orders and drafts quotes and invoices from your own records. Nothing changes until you confirm.',
      },
      {
        title: 'Certified crews on the schedule',
        body: 'Operator certifications, medical cards and training records are kept in one place. Admins choose how far ahead cert reminders go out, and dispatchers and admins are warned about expiring certs.',
      },
      {
        title: 'AI-native, with a new modern UI/UX',
        body: 'Boomline is AI-native crane rental software with a new, modern UI/UX, and far easier to use than legacy crane software. Ask the AI Business Analyst questions answered from your own data, or connect your own ChatGPT, Claude or Grok with your approval and your permissions.',
      },
      {
        title: 'Start with scheduling, add more as you grow',
        body: 'Start with crane scheduling and dispatch, then switch on maintenance, inspections, certifications, field tickets and billing when you are ready.',
      },
    ],
  },
  faqs: [
    {
      q: 'What is crane scheduling software?',
      a: 'Crane scheduling software plans which cranes, operators and crews go to which jobs, and when. Boomline does it on one dispatch board and a jobs calendar built for crane companies, with multi-day and multi-crane jobs, an Unscheduled Jobs pipeline and approved time off shown on the board.',
    },
    {
      q: 'Is Boomline crane scheduling software and crane dispatch software in one?',
      a: 'Yes. You schedule cranes, operators and crews on the jobs calendar and the dispatch board, then send the dispatch to every employee and outside trucking partner at once.',
    },
    {
      q: 'How does Boomline handle crane crew scheduling?',
      a: 'The dispatch board shows crews, cranes and job sites at a glance, and shows who’s available, assigned or off. Approved time off shows on the board so you don’t double-book an operator who’s out, and outside trucking and outside employees are tracked alongside your own crews.',
    },
    {
      q: 'Can Boomline schedule multi-day and multi-crane jobs?',
      a: 'Yes. The jobs calendar and list views handle multi-day and multi-crane jobs, and each job carries the address, contact, lift specs and access notes the operator needs before showing up.',
    },
    {
      q: 'What happens to jobs that aren’t scheduled yet?',
      a: 'They wait in Unscheduled Jobs, the pipeline of work that isn’t on the calendar yet, so you can quote it, schedule it and lose nothing.',
    },
    {
      q: 'Can I turn a quote into a scheduled job?',
      a: 'Yes. Build the quote from your rate tables, send the PDF to the customer, and convert it to a job when it’s won.',
    },
    {
      q: 'Is Boomline mobile-friendly for crane scheduling?',
      a: 'Yes. Boomline runs on iOS, Android and the web, so dispatchers and crews can use a phone, tablet or desktop, and crews see their jobs and daily schedule from any of them.',
    },
    {
      q: 'Can AI help with crane scheduling in Boomline?',
      a: 'Yes. Boomline is AI-native. Boomline AI dispatches crews, opens work orders and drafts quotes and invoices from your own records, and nothing changes until you confirm. Voice AI lets you update jobs or dispatch crews out loud, and you can connect your own ChatGPT, Claude or Grok with your approval and your permissions.',
    },
    {
      q: 'Does Boomline warn me about expiring operator certifications when scheduling?',
      a: 'Yes. Certifications, medical cards and training records are kept in one place. Admins choose how far ahead cert reminders go out, and dispatchers and admins are warned about expiring certs.',
    },
    {
      q: 'How much does Boomline crane scheduling software cost?',
      // No prices on the site: keep this answer free of numbers.
      a: 'Pricing depends on your equipment and the modules you use. Book a demo for a quote.',
    },
  ],
  cta: {
    heading: 'See crane scheduling in Boomline',
    body: 'Book a platform walkthrough. We’ll show you the dispatch board and jobs calendar running on a real crane company’s data.',
  },
}

export default function CraneSchedulingSoftware() {
  return <SolutionPage content={content} />
}
