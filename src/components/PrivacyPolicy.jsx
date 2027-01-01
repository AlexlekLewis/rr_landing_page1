import React from 'react';
import { Link } from 'react-router-dom';
import Footer from './Footer';

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-white text-rr-dark">
            {/* Header */}
            <div
                className="py-20 md:py-28 text-center text-white relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #001D48 0%, #1226AA 40%, #E11F8F 100%)' }}
            >
                <div className="absolute inset-0 bg-black/20" />
                <div className="relative z-10 container mx-auto px-6">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-white/80 hover:text-white text-sm mb-8 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Home
                    </Link>
                    <h1 className="text-4xl md:text-5xl font-black uppercase tracking-wide">Privacy Policy</h1>
                    <p className="text-white/90 mt-4 text-sm font-semibold">Rajasthan Royals Academy Melbourne: website, Player Portal and DNA app</p>
                    <p className="text-white/70 mt-4 text-sm">Version 2.1 · Last updated 1 January 2027</p>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-6 py-16 max-w-3xl">
                <div className="prose prose-lg max-w-none space-y-10">

                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">1. Who we are and what this covers</h2>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">Rajasthan Royals Academy Melbourne ("the Academy", "we", "us") is run by Whitewall Sport. It is a cricket academy in Melbourne, Victoria, with centres in Mickleham and Cranbourne North. Most of our players are under 18.</p>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">This policy covers the personal information we handle through:</p>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li><strong>our website</strong>, rramelbourne.com, where families enquire, register and pay;</li>
                    <li><strong>the Player Portal</strong>, portal.rramelbourne.com, where players and coaches log in for sessions, attendance, check-ins and assessments; and</li>
                    <li><strong>the DNA app</strong>, where players in some 2026 programs built a cricket profile and coaches assessed it. <strong>The DNA app is closed.</strong> Since 9 December 2026 no player, parent or coach can log in to it, and every player and coach login has been switched off. Only Whitewall Sport, which owns and is responsible for the records, can open them. We still hold the records made in the app, and this policy covers them. A player who used the app, or their parent or guardian, can still ask us for a copy of their records, or ask us to correct or delete them (section 13).</li>
                    </ul>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">It explains what we collect, why, who sees it, where it goes, how software and artificial intelligence (AI) are used, and how to see, correct or delete what we hold.</p>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>Privacy contact:</strong> email <a href="mailto:info@rramelbourne.com" className="text-rr-pink underline">info@rramelbourne.com</a> with "Privacy" in the subject line. We acknowledge within 5 business days and answer within 30 days.</p>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">2. The short version, for players</h2>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li>We keep your name, date of birth, contact details, your cricket history, what your coaches record about your cricket, and what you write in check-ins and journals.</li>
                    <li>We use it to coach you, keep you safe at training and run your program.</li>
                    <li>Your coaches and Academy staff see what their job needs. Other players do not see your results, notes, health details or contact details.</li>
                    <li>Software works out some scores and suggestions about your cricket. A coach makes the decision, not the software.</li>
                    <li>Coaches can use an AI writing tool to help draft your written feedback. Your coach is responsible for what it says.</li>
                    <li>Academy staff use two AI tools, Claude and ChatGPT, in their daily work: to handle email, look up and update records, and write reports. Those tools read information about players when they do this. Section 7.3 explains it in full.</li>
                    <li>You, or your parent or guardian, can ask to see what we hold, fix it, or have it deleted. Email <a href="mailto:info@rramelbourne.com" className="text-rr-pink underline">info@rramelbourne.com</a>.</li>
                    <li>If something worries you, tell a coach you trust, or use "Report something" in the portal.</li>
                    </ul>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">3. What we collect</h2>
                    <div className="overflow-x-auto mb-4"><table className="w-full text-left text-sm border border-gray-200">
                    <thead className="bg-gray-50"><tr><th className="p-3 border-b border-gray-200 font-bold text-rr-navy align-top">Kind of information</th><th className="p-3 border-b border-gray-200 font-bold text-rr-navy align-top">Examples</th><th className="p-3 border-b border-gray-200 font-bold text-rr-navy align-top">Where it is collected</th></tr></thead>
                    <tbody>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Who the player is</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Name, date of birth, gender, photo, height</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Website forms, portal, DNA app</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Contact details</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Player's email and phone where given; a parent or guardian's name, email and phone; an emergency contact; suburb</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Website forms, portal, DNA app</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Cricket background</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Club, association, competition history, match statistics (including public records on PlayHQ), playing role and style</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Website forms, portal, DNA app</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Coaching records</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Coaches' ratings, assessments and written notes, test results such as how fast the ball leaves the bat and fitness tests, attendance, ball-by-ball records from scored training games, development scores</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Portal, DNA app</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">What the player tells us</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Goals, self-ratings, weekly check-ins, journal entries, answers to mental-skills questions, support messages</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Portal, DNA app</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Health and wellbeing (see section 5)</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Injuries a player or parent tells us about, "niggles or injuries" and mood answers in check-ins, a reason for missing training such as "sick" or "hurt", first aid given after an incident, a vision-tracking test</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Website forms, portal, DNA app</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Payments</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">What was paid, when and by whom. Stripe takes the payment. We never see or store card numbers.</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Website, portal</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Agreements</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Which terms, codes of conduct and photo and social media consents were ticked</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Website forms</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Tours only</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Passport, travel, medical and insurance details. A separate tour notice covers these.</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Tour forms</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Coaches and staff</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Qualifications, Working With Children Check details, availability, hours, pay, bank and superannuation details, tax file number where the law requires it, ABN</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Portal</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Sign-in and usage</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Login name or email, a scrambled (hashed) password, when you signed in, which screens were used, a record of changes made</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Portal, DNA app</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Website visits</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Pages viewed, the ad or link that brought you, device and browser type, internet (IP) address</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Website</td></tr>
                    </tbody></table></div>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">We collect it from the player, from a parent or guardian, from our coaches and staff, from Stripe when a payment is made, and from public match records on PlayHQ.</p>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>If you choose not to give us something:</strong> we need a player's name, date of birth and an emergency contact to coach them safely. Check-in, journal and self-rating answers are optional. Telling us about an injury is the player's or parent's choice, and it helps us adjust training.</p>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">4. Why we collect it</h2>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li><strong>To coach:</strong> plan sessions, assess and track development, group players by age and level, and give feedback.</li>
                    <li><strong>To keep players safe:</strong> know who to call, notice when a player may need someone to check in with them, and respond to incidents and child safety concerns.</li>
                    <li><strong>To run programs:</strong> registrations, rosters, attendance, make-up sessions, uniforms, payments, coach rosters and pay, and tours.</li>
                    <li><strong>To contact families</strong> about training times, changes and payments.</li>
                    <li><strong>To tell parents and adult players about Academy programs</strong>, where they have not opted out (section 10).</li>
                    <li><strong>To learn how people find us:</strong> when someone registers, enquires or pays, we keep the website visits that led to it with their details (section 10).</li>
                    <li><strong>To meet legal duties:</strong> child safety, tax, workplace safety and record keeping.</li>
                    </ul>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">We never sell personal information.</p>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">5. Health information</h2>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">Injury details, mood and "niggles" answers, illness as a reason for absence, first aid records and tour medical details are health information. Victoria's Health Records Act 2001 applies to them, as well as the Privacy Act where it covers us.</p>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li>We use health information only to keep a player safe and to adjust their training.</li>
                    <li>In the portal, a player's weekly mood and "niggles" answers go to their head coach and centre administrator, not to every coach.</li>
                    <li>By giving us health information, you agree to us using it this way. Optional questions can be left blank.</li>
                    <li>Our check-ins are not a medical or psychological assessment and do not replace a doctor, physiotherapist or psychologist.</li>
                    </ul>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">6. Players under 18</h2>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li>A parent or guardian completes website registration for a player under 18 and agrees to our terms for them.</li>
                    <li>A parent or guardian can ask to see, correct or delete a player's information. A player aged 15 or over can also ask for themselves.</li>
                    <li>We do not send the details of players under 18 to advertising platforms, and we do not aim advertising at them (section 10).</li>
                    <li>Player photos in the portal and DNA app are for coaches to identify players. Using a player's image on social media or in marketing needs the separate consent ticked at registration, and a parent can withdraw it at any time.</li>
                    <li>We follow the Victorian Child Safe Standards. A concern can be raised with any coach, through "Report something" in the portal, or with Victoria's Social Services Regulator. In an emergency, call 000.</li>
                    </ul>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">7. Software and AI: how computers help us make decisions</h2>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">From 10 December 2026, Australian privacy law requires organisations to say where a computer program makes a decision about a person, or does something that substantially helps a person make one. This section lists every place we do that.</p>
                    <h3 className="text-lg font-bold text-rr-navy mt-8 mb-3">7.1 Where software helps, and a person decides</h3>
                    <div className="overflow-x-auto mb-4"><table className="w-full text-left text-sm border border-gray-200">
                    <thead className="bg-gray-50"><tr><th className="p-3 border-b border-gray-200 font-bold text-rr-navy align-top">What the software does</th><th className="p-3 border-b border-gray-200 font-bold text-rr-navy align-top">Information it uses</th><th className="p-3 border-b border-gray-200 font-bold text-rr-navy align-top">Who decides</th></tr></thead>
                    <tbody>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top"><strong>Development scores and a suggested ability level.</strong> The portal and the DNA app calculate scores from a player's record and suggest a level from 1 to 5.</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Date of birth and age, competition history and level, match statistics, coaches' ratings, the player's self-ratings, and whether the player has said they are returning from injury</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Coaches. The scores are a guide for coaches when grouping players. In the portal, the suggested level is visible to staff only.</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top"><strong>A suggested squad or group.</strong> The portal proposes a squad that fits a player's age and level.</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Age, suggested ability level, squad size</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">A staff member confirms each placement and can choose a different squad, with the reason recorded.</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top"><strong>A suggested team list for carnivals and match days.</strong></td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">A coach's 1 to 5 rating or a strength score</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Coaches. Every player can be moved.</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top"><strong>Wellbeing flags.</strong> When a player submits a weekly check-in, the portal raises a flag for low mood (a score of 2 or below out of 5), a "niggle or injury" answer, or a chance of missing training.</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">The player's check-in answers, which include health information</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">The head coach reads each flag and decides whether to follow up. The software takes no other action.</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top"><strong>Draft written feedback from an AI tool</strong> (section 7.3).</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">The player's name and the coach's own ratings and notes. In the DNA app, also date of birth, club, height, playing role, match statistics and self-ratings.</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">The coach, who is responsible for reading and correcting the text.</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top"><strong>Coach pay checks.</strong> The portal holds a coach's submitted hours for a session until someone has confirmed the coach attended it.</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Coach's hours and the session register</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">The Director or a head coach confirms attendance, which releases the hours for pay.</td></tr>
                    </tbody></table></div>
                    <h3 className="text-lg font-bold text-rr-navy mt-8 mb-3">7.2 What software does on its own</h3>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li><strong>Creates a player record after payment.</strong> When a website registration is paid and clearly matches one person, the portal creates the player's record without staff input. If the match is unclear, a staff member reviews it.</li>
                    <li><strong>Worked out a player's "T20 identity"</strong> (batting and bowling style) from their quiz answers in the DNA app, and showed it to the player. A coach could record a different one. No new ones are being made while the app is closed.</li>
                    <li><strong>Awards fitness badges</strong> when the set exercises are logged.</li>
                    <li><strong>Sends reminder emails</strong> about sessions and payments.</li>
                    </ul>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">None of these uses health information. If you think any result in 7.1 or 7.2 is wrong, email <a href="mailto:info@rramelbourne.com" className="text-rr-pink underline">info@rramelbourne.com</a> and a person will review it.</p>
                    <h3 className="text-lg font-bold text-rr-navy mt-8 mb-3">7.3 The AI tools we use</h3>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">We use two AI tools. Both are made by companies in the United States, and what we send them is processed on their servers in the United States.</p>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li><strong>Claude</strong>, made by Anthropic.</li>
                    <li><strong>ChatGPT</strong>, made by OpenAI. This includes OpenAI's coding tool, Codex.</li>
                    </ul>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">We use them in two ways.</p>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>1. Built into our apps (Claude only)</strong></p>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li><strong>Assessment reports in the portal.</strong> A coach can press "Draft with AI". The player's name and the notes the coach has typed for that assessment are sent, and a draft report comes back for the coach to edit.</li>
                    <li><strong>DNA profiles and batting reports in the DNA app.</strong> Before the app was closed, a coach could generate the written parts of a player's profile (summary, strengths, priorities and a development plan). The information listed in the table above was sent. The player's injury answers, journal entries and check-ins were not sent. Now that the app is closed, only Whitewall Sport can do this.</li>
                    </ul>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>2. Used by our staff to run the Academy (Claude and ChatGPT)</strong></p>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">The Academy's owner, managers and staff use Claude and ChatGPT as working assistants every day. This is a large part of how the Academy is run, so we set it out in full.</p>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li><strong>Email.</strong> The tools read emails sent to the Academy, sort them, find earlier messages, draft replies and send emails when a staff member tells them to. That includes emails from parents and players, and whatever is written in them.</li>
                    <li><strong>Records.</strong> The tools are connected to our databases, spreadsheets, payment records and files. They look up, check, compare and summarise records, and add or change records when a staff member tells them to.</li>
                    <li><strong>Reports and documents.</strong> The tools build rosters, attendance and payment summaries, player lists, coaching documents, letters, posters and web pages.</li>
                    <li><strong>Building our software.</strong> The tools write and test the code for our website, the Player Portal and the DNA app. To do that they can read the databases behind those services.</li>
                    </ul>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>What information this involves.</strong> In this work the tools can read any of the kinds of information in section 3: names, dates of birth, contact details, cricket and coaching records, attendance, payments, and what players and parents have written to us. That sometimes includes health information, for example an injury mentioned in an email or a check-in. We do not give the tools tour passport details on purpose, but a tool that searches our email or files may come across them.</p>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>Who is in charge.</strong> A staff member starts each task, checks the result and is responsible for it. The tools do not act on their own schedule to make decisions about a player.</p>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>Training AI on your information.</strong> Claude and ChatGPT each have a setting that lets the company use what is typed into them to train its AI models. Our rule is that staff may only use these tools for Academy work on accounts where that setting is switched off. The companies still store what we send them for a period, under their own terms, to provide the service and to check for misuse.</p>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>What AI does not do at the Academy.</strong> It does not select or grade players. It does not make decisions about health or welfare. Players do not chat with it. We do not use face recognition or voice recording. We do not sell personal information to AI companies or to anyone else.</p>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>Questions.</strong> If you want to know how AI was used with your information or your player's information, email <a href="mailto:info@rramelbourne.com" className="text-rr-pink underline">info@rramelbourne.com</a> and we will tell you.</p>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">8. Who sees personal information</h2>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>Inside the Academy</strong>, people see what their role needs: a player's own coaches, the head coach and centre administrator, the Director and academy administrators, and a named safeguarding team for incident reports. Other players see only a player's name and group, and, in scored training games, cricket statistics from those games.</p>
                    <p className="text-rr-dark/80 leading-relaxed mb-4"><strong>Outside the Academy</strong>, we share personal information only with:</p>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li>the service providers in section 9, who may use it only to provide their service to us;</li>
                    <li>the Rajasthan Royals group, which has teams in India and other countries, only when an individual player is put forward for a Royals opportunity overseas. A staff member sends that player's details by hand. We send the Royals nothing as a routine, and no software or AI does it;</li>
                    <li>tour partners (travel agent, airline, visa service), as set out in the tour notice;</li>
                    <li>emergency services or a doctor if a player is hurt or unwell;</li>
                    <li>child protection authorities, police or regulators where the law requires or allows it;</li>
                    <li>anyone else only with your agreement.</li>
                    </ul>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">9. Where it is stored, and what goes overseas</h2>
                    <div className="overflow-x-auto mb-4"><table className="w-full text-left text-sm border border-gray-200">
                    <thead className="bg-gray-50"><tr><th className="p-3 border-b border-gray-200 font-bold text-rr-navy align-top">Provider</th><th className="p-3 border-b border-gray-200 font-bold text-rr-navy align-top">What it does for us</th><th className="p-3 border-b border-gray-200 font-bold text-rr-navy align-top">Where</th></tr></thead>
                    <tbody>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Supabase</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Database for the Player Portal</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Sydney, Australia</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Supabase</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Database for the website and the DNA app</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">United States</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Vercel</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Runs the web pages of all three services</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Australia and United States</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Anthropic (Claude)</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">AI drafting in our apps, and the AI system our staff use for email, records, reports and building software (section 7.3)</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">United States</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">OpenAI (ChatGPT)</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">AI system our staff use for email, records, reports and building software (section 7.3)</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">United States</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Stripe</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Takes payments</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Australia and United States</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Resend</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Sends our emails</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">United States</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Google (Sheets) and Zapier</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Hold copies of registrations so staff can manage rosters</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">United States</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Slack</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Told staff when a new DNA profile was submitted (name, club, role, date of birth)</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">United States</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Meta and Google</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Advertising (section 10)</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">United States</td></tr>
                    <tr><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Cloudflare</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">Checks that website forms are filled in by a person, not a bot</td><td className="p-3 border-b border-gray-200 text-rr-dark/80 align-top">United States</td></tr>
                    </tbody></table></div>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">So personal information, including some health information, is handled in the <strong>United States</strong> as well as Australia. For tours, it also goes to the countries travelled to. We stay responsible for it wherever it is handled.</p>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">10. Advertising, cookies and marketing messages</h2>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li><strong>The website</strong> uses the Meta Pixel (Facebook and Instagram). It records the pages you view, the ad that brought you, and your device and internet address, so we can measure our ads and show them to people who have visited. Our systems also tell Meta and Google when a sign-up comes from one of their ads.</li>
                    <li><strong>How you found us.</strong> Your browser keeps a short history of your visits to our website: the ad, link or search site that brought you, and the pages you saw. If you register, enquire or pay, we save that history with your email address, and your answer if you tell us how you heard about us, so we know which of our efforts work. If you never do, it stays in your browser. We do not share it with advertisers.</li>
                    <li><strong>Matching.</strong> We may send a parent's or adult player's email and phone number to Meta and Google in scrambled (hashed) form, so they can show or stop showing our ads to that person. We never send the details of players under 18.</li>
                    <li><strong>The Player Portal and DNA app</strong> carry no advertising or advertising trackers. The DNA app kept its own count of which screens were used, to improve it.</li>
                    <li><strong>Marketing emails</strong> go to parents and adult players, and every one has an unsubscribe link. Messages about a program you are enrolled in (times, changes, payments) are part of the program.</li>
                    <li><strong>To opt out</strong> of marketing or ad matching, email <a href="mailto:info@rramelbourne.com" className="text-rr-pink underline">info@rramelbourne.com</a> or use the unsubscribe link. You can also block cookies in your browser settings.</li>
                    </ul>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">11. How long we keep it</h2>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">We keep a player's records while they train with us and afterwards for as long as child safety, tax and insurance rules require. Tour passport and medical details are deleted after the tour. We do not yet delete other records on a fixed timetable. You can ask us to delete information at any time (section 13).</p>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">12. How we protect it</h2>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li>Access is by individual login, and each role sees only what it needs.</li>
                    <li>Connections to all three services are encrypted (https).</li>
                    <li>In the portal, incident reports, coach bank details and tax file numbers have extra restrictions, and opening them is recorded.</li>
                    <li>If information is lost or seen by someone who should not see it, and serious harm is likely, we will tell the people affected and the Office of the Australian Information Commissioner.</li>
                    </ul>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">No system is perfectly secure. Tell us straight away if you think an account or record has been misused.</p>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">13. Seeing, correcting or deleting your information</h2>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">Email <a href="mailto:info@rramelbourne.com" className="text-rr-pink underline">info@rramelbourne.com</a>. It is free. We may check your identity first, and we answer within 30 days.</p>
                    <ul className="list-disc pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li><strong>See it:</strong> we will give you a copy of what we hold about you or your player.</li>
                    <li><strong>Correct it:</strong> we will fix anything wrong or out of date.</li>
                    <li><strong>Delete it:</strong> we will delete it unless a law (for example child safety or tax law) requires us to keep it, and we will tell you if that applies.</li>
                    </ul>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">If we refuse a request, we will explain why in writing.</p>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">14. Complaints</h2>
                    <ol className="list-decimal pl-6 space-y-2 text-rr-dark/80 mb-4">
                    <li>Email <a href="mailto:info@rramelbourne.com" className="text-rr-pink underline">info@rramelbourne.com</a> with "Privacy complaint" in the subject line. We acknowledge within 5 business days and answer within 30 days.</li>
                    <li>If you are not satisfied, you can complain to the Office of the Australian Information Commissioner: oaic.gov.au or 1300 363 992.</li>
                    <li>For health information, you can also complain to the Health Complaints Commissioner (Victoria): hcc.vic.gov.au or 1300 582 113.</li>
                    </ol>
                    </section>
                    
                    <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-rr-navy mb-4">15. Changes to this policy</h2>
                    <p className="text-rr-dark/80 leading-relaxed mb-4">We update this policy when what we do changes. The version number and date are at the top. Version 2.0 (10 December 2026) added the Player Portal and the DNA app's records, section 7 on software and AI (including how our staff use Claude and ChatGPT), and section 9 on overseas handling. Version 2.1 (1 January 2027) added how we record the way people find us (sections 4 and 10).</p>
                    </section>
                    
                </div>

                {/* Back to Home */}
                <div className="mt-16 pt-8 border-t border-gray-200 text-center">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-rr-pink hover:text-rr-navy font-semibold transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Return to Home
                    </Link>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default PrivacyPolicy;
