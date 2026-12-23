// These examples use the same sample accounts and figures as the interactive tour.
export const guides = [
  {
    slug: 'muslim-budgeting',
    title: 'Monthly Budget Planner for Muslims',
    heading: 'A monthly budget that starts on payday',
    description: 'Set a financial month, plan for groceries, family support and giving, and check remaining category budgets in the free BarakahFlow app.',
    intro: 'If you get paid on the 25th, the first week of your budget crosses two calendar months. BarakahFlow lets you see that week in one place.',
    image: 'budget',
    alt: 'December budget showing AED 2,876.35 left and separate limits for groceries, dining, transport and shopping.',
    content: `<h2>Choose when your month begins</h2>
      <p>Set your financial month to start on your usual payday. With a start day of 25, the period from 25 November through 24 December includes both the rent you pay on 1 December and your shopping on 27 November.</p>
      <p>Check your <a href="/bill-tracker">recurring bills</a> for that period before deciding how much to put in each spending category. A balance on payday can include money you’ll need for rent next week.</p>
      <h2>Set a limit you can check at the shop</h2>
      <p>Start with one category you use often. In the example, the monthly grocery budget is AED 1,350. After AED 692.72 in purchases, the <strong>Left</strong> view shows AED 657.28. A grocery shop of AED 120 would bring that down to AED 537.28.</p>
      <p>Switch to <strong>Spent</strong> when you want to review what went out. If the numbers look off, check the dates and categories of your <a href="/expense-tracker">expense records</a> before adjusting the limit.</p>
      <h2>How would a Ramadan budget change?</h2>
      <p>Think about which costs move. If you’re hosting two iftars, include the extra groceries in the pay period when you’ll shop. List Eid gifts, family support and voluntary giving separately so you can see what you’ve set aside for each.</p>
      <p>If you’re also saving for a trip, use the <a href="/hajj-umrah-savings">Hajj and Umrah savings planner</a> to see how much of each month’s income you’d need for that goal.</p>`
  },
  {
    slug: 'expense-tracker',
    title: 'Free Expense Tracker Without Bank Linking',
    heading: 'Track expenses without linking a bank',
    description: 'Use BarakahFlow as a manual expense tracker for cash and bank accounts. Log income and spending, check transfers and review your week by category.',
    intro: 'A coffee paid for in cash is easy to forget. Record it while you have the receipt, then see what changed in your account and your budget.',
    image: 'entry',
    alt: 'A sample AED 35.50 café expense assigned to Dining and the Everyday account.',
    content: `<h2>Start with the money you have today</h2>
      <p>Add a starting balance for each account you want to track. If you keep cash in your wallet, give it a separate account. Enter each balance in its own currency. You don’t need to share your bank login or import a statement.</p>
      <p>Pick a starting date. If your opening balance already includes yesterday’s salary, entering the same salary again as income would count it twice.</p>
      <h2>Log an expense in Quick Spend</h2>
      <ol>
        <li>Open Quick Spend and enter the amount. In the <a href="/#features">app tour</a>, the café bill is AED 35.50.</li>
        <li>Choose Dining and the account you paid from. Use the full transaction form for an earlier date or a note.</li>
        <li>Save once. The sample <a href="/muslim-budgeting">monthly budget</a> goes from AED 2,911.85 left to AED 2,876.35.</li>
      </ol>
      <h2>Is a cash withdrawal an expense?</h2>
      <p>Suppose you withdraw AED 100 from Everyday and put it into a cash account you also track. Record the move as a transfer. The two balances change, but you still have the same total. If you spend AED 12 on lunch, record just AED 12 as a cash expense.</p>
      <h2>Review your week</h2>
      <p>Open Insights to compare spending by day and category. For a surprising total, search your transaction history and check the amount, account and date against your receipts.</p>`
  },
  {
    slug: 'bill-tracker',
    title: 'Recurring Bill Tracker and Subscription Calendar',
    heading: 'Keep bills and subscriptions on one calendar',
    description: 'Track recurring bills, upcoming payments, subscription renewals and free trial dates. See what’s unpaid and record payments in BarakahFlow.',
    intro: 'An electricity estimate, an automatic phone payment and a free trial can all fall in the same week. The bill calendar helps you see what needs attention.',
    image: 'bills',
    alt: 'Bills calendar with a utility estimate, phone plan, music subscription and a trial ending on 28 December.',
    content: `<h2>What’s due before the next payday?</h2>
      <p>Enter each bill’s name, amount, due date and how often it repeats. Use the calendar to check the days before your next paycheque. Look at subscriptions separately when you want to review renewals.</p>
      <p>In this example, payday is 25 December. Three items fall before it.</p>
      <ul>
        <li><strong>18 December</strong> · AED 315.75 for electricity, still an estimate.</li>
        <li><strong>22 December</strong> · AED 149 for the mobile plan.</li>
        <li><strong>24 December</strong> · AED 21.99 for a music subscription.</li>
      </ul>
      <p>That’s AED 486.74 to plan for before payday. The calendar shows AED 726.74 through the end of December because it also includes a possible AED 240 renewal on the 28th.</p>
      <h2>Check free trials before they renew</h2>
      <p>For a trial, record when it ends and what the next charge would be. If you decide to cancel, do that with the provider. Changing a record in BarakahFlow leaves the subscription itself unchanged.</p>
      <h2>Record a bill once it’s paid</h2>
      <p>When the payment clears, check the actual amount against the estimate. Record the payment in Bills and review the next due date. Before entering a second expense, look for the payment in your <a href="/expense-tracker">transaction history</a>.</p>
      <p>BarakahFlow tracks payments you make elsewhere. It can’t debit your account. For a view of what’s left after bills, <a href="/muslim-budgeting">set up a budget around payday</a>.</p>`
  },
  {
    slug: 'hajj-umrah-savings',
    title: 'Hajj and Umrah Savings Calculator',
    heading: 'How much should I save each month for Hajj or Umrah?',
    description: 'Calculate a monthly savings target for Hajj or Umrah using your own trip cost, savings and timeline. Try the free planner without signing in.',
    intro: 'Use your own trip estimate and count the months until the payment is due. You can try different dates here without an account.',
    image: 'savings',
    alt: 'Umrah savings goal at 60%, with AED 4,500 saved towards a target of AED 7,500.',
    content: `<h2>Monthly savings calculator</h2>
      <div class="planner" hidden>
        <p>Use the same currency for both amounts. These figures stay in this tab and don’t update the app.</p>
        <div class="fields">
          <label>Trip target<input id="target" type="number" inputmode="decimal" required min="0.01" step="0.01" value="7500"></label>
          <label>Already saved<input id="saved" type="number" inputmode="decimal" required min="0" step="0.01" value="4500"></label>
          <label>Months left<input id="months" type="number" inputmode="numeric" required min="1" step="1" value="6"></label>
        </div>
        <output for="target saved months" aria-live="polite"></output>
      </div>
      <p>Subtract what you’ve already saved from the target, then divide the difference by the number of months left. The planner rounds the monthly amount up to two decimal places.</p>
      <p>For example, an Umrah fund of AED 4,500 towards AED 7,500 leaves AED 3,000 to save. With six months left, that’s <strong>AED 500 per month</strong>. With four months left, it’s AED 750. These figures illustrate the maths. Use a current quote for your own trip.</p>
      <h2>Which costs belong in the target?</h2>
      <p>Check what your package includes before adding flights, accommodation, local travel and meals. For two travellers, check whether the price is per person or for the room. Use the date you need to pay the balance, which may be earlier than the day you travel.</p>
      <h2>Track contributions in BarakahFlow</h2>
      <p>In Savings, name the goal, enter your target and choose a date. Record each contribution as you set money aside. If you use some of it for another purpose, record the withdrawal and recalculate using the new balance.</p>
      <p>The app tracks your progress. You keep the funds in your own account and arrange any transfers yourself. You can compare your monthly target with your <a href="/muslim-budgeting">payday budget</a>.</p>`
  },
  {
    slug: 'zakat-guide',
    title: 'Zakat Calculator Guide | Savings, Gold and Nisab',
    heading: 'How the BarakahFlow Zakat calculator works',
    description: 'Preview the in-app Zakat calculator. See what to gather for cash, savings and gold, how to compare methods and how to read a projection. Access is limited.',
    intro: 'The calculator is available to select signed-in accounts. This guide uses sample screens. You can follow along without entering any financial information.',
    image: 'zakat',
    alt: 'Calculator method screen offering Hanafi, Maliki, Shafi‘i and Hanbali options and a comparison view.',
    content: `<h2>Which records do I need?</h2>
      <p>Choose the date you want to review. Gather your cash and savings balances for that date. For gold or silver, have the weight and purity available. Keep details of other assets and debts nearby so you can check how the method you follow treats them.</p>
      <p>Watch for overlaps. For example, if your Umrah fund is part of a savings account, the account balance may already include it. Check the breakdown before entering the same amount twice.</p>
      <h2>Compare calculation methods</h2>
      <p>The preview offers Hanafi, Maliki, Shafi‘i and Hanbali options. You can compare the four views and review their assumptions. Look at which assets each method includes, the treatment of debts and the threshold used in the calculation.</p>
      <h2>Check nisab and the lunar year</h2>
      <p>The calculator compares the wealth it counts with a threshold called <strong>nisab</strong>. Check the selected basis, metal prices, currency and date. The timing step asks when you reached the threshold and whether a full lunar year (hawl) has passed.</p>
      <p>If you’re unsure about the date, check earlier statements. A projection shows what the estimate could be at a later date. It doesn’t establish what is due today.</p>
      <h2>Can I pay Zakat here?</h2>
      <p>No. BarakahFlow provides educational estimates. You arrange payment separately. Ask a qualified scholar about your circumstances, especially if you’re unsure which method or dates to use.</p>
      <p>For questions about the controls, <a href="/support#i-have-a-question-about-a-zakat-estimate">get help with the calculator</a>.</p>`
  }
];
