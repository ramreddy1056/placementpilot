-- PlacementPilot: Aptitude practice module (question bank + attempts)
-- Run this in the Supabase SQL Editor after 0001_create_profiles.sql.

-- ---------------------------------------------------------------------------
-- Question bank (read-only for logged-in students)
-- ---------------------------------------------------------------------------
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  topic text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  question text not null,
  options jsonb not null check (
    jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4
  ),
  correct_option integer not null check (correct_option between 0 and 3),
  explanation text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table public.questions is 'Aptitude practice question bank (read-only for students)';

alter table public.questions enable row level security;

revoke all on table public.questions from anon;
grant select on table public.questions to authenticated;

drop policy if exists "Students can view active questions" on public.questions;
create policy "Students can view active questions"
  on public.questions
  for select
  to authenticated
  using (is_active);

-- ---------------------------------------------------------------------------
-- Practice attempts (one row per completed practice session)
-- ---------------------------------------------------------------------------
create table if not exists public.aptitude_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  score integer not null check (score >= 0),
  total integer not null check (total > 0 and score <= total),
  answers jsonb not null default '[]'::jsonb,
  duration_seconds integer check (duration_seconds >= 0),
  created_at timestamptz not null default now()
);

create index if not exists aptitude_attempts_user_id_created_at_idx
  on public.aptitude_attempts (user_id, created_at desc);

alter table public.aptitude_attempts enable row level security;

revoke all on table public.aptitude_attempts from anon;
grant select, insert on table public.aptitude_attempts to authenticated;

drop policy if exists "Students can view own aptitude attempts" on public.aptitude_attempts;
create policy "Students can view own aptitude attempts"
  on public.aptitude_attempts
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students can insert own aptitude attempts" on public.aptitude_attempts;
create policy "Students can insert own aptitude attempts"
  on public.aptitude_attempts
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Seed: 50 original quantitative aptitude questions (10 topics x 5)
-- ---------------------------------------------------------------------------
insert into public.questions (slug, topic, difficulty, question, options, correct_option, explanation) values
  ('percentage-score-60', 'Percentages', 'easy',
   $q$A student scored 45 marks out of 60 in a test. What percentage of marks did the student score?$q$,
   $j$["65%", "70%", "75%", "80%"]$j$::jsonb, 2,
   $q$Percentage = (45 / 60) × 100 = 75%.$q$),

  ('percentage-price-increase', 'Percentages', 'easy',
   $q$The price of a notebook increases from ₹80 to ₹100. What is the percentage increase?$q$,
   $j$["20%", "25%", "30%", "80%"]$j$::jsonb, 1,
   $q$Increase = 100 − 80 = ₹20. Percentage increase = (20 / 80) × 100 = 25%.$q$),

  ('percentage-population', 'Percentages', 'medium',
   $q$The population of a town is 12,000. It increases by 10% in the first year and then decreases by 5% in the second year. What is the population after two years?$q$,
   $j$["12,540", "12,600", "12,480", "13,200"]$j$::jsonb, 0,
   $q$After the first year: 12,000 × 1.10 = 13,200. After the second year: 13,200 × 0.95 = 12,540.$q$),

  ('percentage-salary', 'Percentages', 'medium',
   $q$A's salary is 25% more than B's salary. By what percentage is B's salary less than A's salary?$q$,
   $j$["20%", "25%", "15%", "30%"]$j$::jsonb, 0,
   $q$Let B's salary be ₹100. Then A's salary is ₹125. B's salary is ₹25 less than A's out of ₹125, so the percentage = (25 / 125) × 100 = 20%.$q$),

  ('percentage-failed-both', 'Percentages', 'hard',
   $q$In an examination, 35% of the students failed in Mathematics and 25% failed in English, while 10% failed in both subjects. What percentage of the students passed in both subjects?$q$,
   $j$["40%", "50%", "60%", "45%"]$j$::jsonb, 1,
   $q$Failed in at least one subject = 35 + 25 − 10 = 50%. Therefore, students who passed in both = 100 − 50 = 50%.$q$),

  ('profit-loss-bag', 'Profit & Loss', 'easy',
   $q$A shopkeeper buys a bag for ₹400 and sells it for ₹500. What is the profit percentage?$q$,
   $j$["20%", "25%", "30%", "15%"]$j$::jsonb, 1,
   $q$Profit = 500 − 400 = ₹100. Profit % = (100 / 400) × 100 = 25%.$q$),

  ('profit-loss-article-15', 'Profit & Loss', 'easy',
   $q$An article bought for ₹800 is sold at a loss of 15%. What is the selling price?$q$,
   $j$["₹680", "₹720", "₹650", "₹700"]$j$::jsonb, 0,
   $q$Selling price = 800 × (1 − 0.15) = 800 × 0.85 = ₹680.$q$),

  ('profit-loss-cycle', 'Profit & Loss', 'medium',
   $q$By selling a cycle for ₹1,500, a shopkeeper loses 25%. At what price should he sell it to gain 20%?$q$,
   $j$["₹2,200", "₹2,400", "₹2,250", "₹2,500"]$j$::jsonb, 1,
   $q$Cost price = 1,500 / 0.75 = ₹2,000. Selling price for a 20% gain = 2,000 × 1.20 = ₹2,400.$q$),

  ('profit-loss-marked', 'Profit & Loss', 'medium',
   $q$A shopkeeper marks his goods 40% above the cost price and gives a discount of 15% on the marked price. What is his profit percentage?$q$,
   $j$["25%", "20%", "19%", "21%"]$j$::jsonb, 2,
   $q$Assume cost price = ₹100. Marked price = ₹140. Selling price = 140 × 0.85 = ₹119. Profit = ₹19, so profit percentage = 19%.$q$),

  ('profit-loss-two-watches', 'Profit & Loss', 'hard',
   $q$A trader sells two watches for ₹1,980 each. On one watch he gains 10% and on the other he loses 10%. What is his overall profit or loss?$q$,
   $j$["No profit, no loss", "1% loss", "1% gain", "2% loss"]$j$::jsonb, 1,
   $q$Cost of the first watch = 1,980 / 1.10 = ₹1,800. Cost of the second watch = 1,980 / 0.90 = ₹2,200. Total cost = ₹4,000 and total selling price = ₹3,960. Overall loss = ₹40, which is (40 / 4,000) × 100 = 1% loss.$q$),

  ('interest-si-5000', 'Simple & Compound Interest', 'easy',
   $q$Find the simple interest on ₹5,000 at 8% per annum for 3 years.$q$,
   $j$["₹1,000", "₹1,200", "₹1,400", "₹1,250"]$j$::jsonb, 1,
   $q$SI = (P × R × T) / 100 = (5,000 × 8 × 3) / 100 = ₹1,200.$q$),

  ('interest-rate-4000', 'Simple & Compound Interest', 'easy',
   $q$At what rate of simple interest will ₹4,000 amount to ₹4,960 in 4 years?$q$,
   $j$["5%", "6%", "7%", "8%"]$j$::jsonb, 1,
   $q$SI = 4,960 − 4,000 = ₹960. Rate = (SI × 100) / (P × T) = (960 × 100) / (4,000 × 4) = 6% per annum.$q$),

  ('interest-ci-10000', 'Simple & Compound Interest', 'medium',
   $q$Find the compound interest on ₹10,000 at 10% per annum for 2 years, compounded annually.$q$,
   $j$["₹2,000", "₹2,100", "₹2,200", "₹1,900"]$j$::jsonb, 1,
   $q$Amount = 10,000 × (1.10)² = 10,000 × 1.21 = ₹12,100. Compound interest = 12,100 − 10,000 = ₹2,100.$q$),

  ('interest-diff-50', 'Simple & Compound Interest', 'medium',
   $q$The difference between the compound interest and simple interest on a sum of money at 10% per annum for 2 years is ₹50. Find the sum.$q$,
   $j$["₹4,000", "₹5,000", "₹6,000", "₹5,500"]$j$::jsonb, 1,
   $q$For 2 years, the difference is P × (R/100)² = P × (0.1)² = 0.01P. So 0.01P = 50, which gives P = ₹5,000.$q$),

  ('interest-doubles-8', 'Simple & Compound Interest', 'hard',
   $q$A sum of money doubles itself in 8 years at simple interest. In how many years will it become four times itself at the same rate?$q$,
   $j$["16 years", "24 years", "32 years", "20 years"]$j$::jsonb, 1,
   $q$Doubling means the interest earned in 8 years equals the principal. Becoming four times requires interest equal to 3 times the principal, which takes 3 × 8 = 24 years.$q$),

  ('ratio-ac', 'Ratio & Proportion', 'easy',
   $q$If A : B = 3 : 4 and B : C = 6 : 7, what is A : C?$q$,
   $j$["9 : 14", "9 : 7", "3 : 4", "7 : 9"]$j$::jsonb, 0,
   $q$Make B common: A : B = 9 : 12 and B : C = 12 : 14. So A : B : C = 9 : 12 : 14, giving A : C = 9 : 14.$q$),

  ('ratio-divide-1200', 'Ratio & Proportion', 'easy',
   $q$₹1,200 is divided between A and B in the ratio 5 : 7. How much does B receive?$q$,
   $j$["₹500", "₹600", "₹700", "₹750"]$j$::jsonb, 2,
   $q$Total parts = 5 + 7 = 12. Each part = 1,200 / 12 = ₹100. B's share = 7 × 100 = ₹700.$q$),

  ('ratio-class', 'Ratio & Proportion', 'medium',
   $q$The ratio of boys to girls in a class is 5 : 3. If there are 40 boys, how many students are there in the class in total?$q$,
   $j$["56", "60", "64", "72"]$j$::jsonb, 2,
   $q$5 parts = 40 boys, so 1 part = 8 students. Total parts = 5 + 3 = 8, so total students = 8 × 8 = 64.$q$),

  ('ratio-three-shares', 'Ratio & Proportion', 'medium',
   $q$₹2,400 is divided among A, B, and C in the ratio 2 : 3 : 5. What is the difference between the largest share and the smallest share?$q$,
   $j$["₹600", "₹720", "₹840", "₹960"]$j$::jsonb, 1,
   $q$Total parts = 2 + 3 + 5 = 10. One part = 2,400 / 10 = ₹240. Largest share = 5 × 240 = ₹1,200; smallest = 2 × 240 = ₹480. Difference = ₹720.$q$),

  ('ratio-pencils-pens', 'Ratio & Proportion', 'hard',
   $q$5 pencils and 7 pens cost ₹130, while 8 pencils and 14 pens cost ₹236. Find the cost of one pencil and one pen, respectively.$q$,
   $j$["₹10 and ₹12", "₹12 and ₹10", "₹8 and ₹14", "₹14 and ₹8"]$j$::jsonb, 1,
   $q$Let a pencil cost ₹p and a pen cost ₹q. Then 5p + 7q = 130 and 8p + 14q = 236. Doubling the first equation gives 10p + 14q = 260. Subtracting the second from it: 2p = 24, so p = 12. Then 5(12) + 7q = 130 gives 7q = 70, so q = 10. A pencil costs ₹12 and a pen costs ₹10.$q$),

  ('averages-first-10', 'Averages & Mixtures', 'easy',
   $q$What is the average of the first 10 natural numbers?$q$,
   $j$["5", "5.5", "6", "6.5"]$j$::jsonb, 1,
   $q$Sum = 1 + 2 + ... + 10 = 55. Average = 55 / 10 = 5.5.$q$),

  ('averages-excluded', 'Averages & Mixtures', 'easy',
   $q$The average of 5 numbers is 24. When one number is excluded, the average of the remaining numbers becomes 22. Find the excluded number.$q$,
   $j$["30", "32", "34", "28"]$j$::jsonb, 1,
   $q$Total of 5 numbers = 5 × 24 = 120. Total of the remaining 4 = 4 × 22 = 88. Excluded number = 120 − 88 = 32.$q$),

  ('averages-cricketer', 'Averages & Mixtures', 'medium',
   $q$A cricketer has an average of 32 runs in 10 innings. How many runs must he score in the 11th innings to raise his average to 35?$q$,
   $j$["35", "55", "65", "75"]$j$::jsonb, 2,
   $q$Current total = 10 × 32 = 320. Required total after 11 innings = 11 × 35 = 385. Runs needed = 385 − 320 = 65.$q$),

  ('averages-mixture', 'Averages & Mixtures', 'medium',
   $q$A mixture of 40 litres contains milk and water in the ratio 3 : 1. How much water must be added so that the ratio of milk to water becomes 3 : 2?$q$,
   $j$["5 litres", "10 litres", "15 litres", "20 litres"]$j$::jsonb, 1,
   $q$Milk = (3/4) × 40 = 30 litres and water = (1/4) × 40 = 10 litres. For milk : water to be 3 : 2 with 30 litres of milk, water must be 20 litres. Extra water needed = 20 − 10 = 10 litres.$q$),

  ('averages-girls-count', 'Averages & Mixtures', 'hard',
   $q$In a class of 30 students, the average marks of the boys is 65 and the average marks of the girls is 60. If the overall average of the class is 63, how many girls are in the class?$q$,
   $j$["10", "12", "15", "18"]$j$::jsonb, 1,
   $q$Let the number of girls be g, so the number of boys is 30 − g. Total marks = 63 × 30 = 1,890. Also, 65(30 − g) + 60g = 1,890, which gives 1,950 − 5g = 1,890, so 5g = 60 and g = 12.$q$),

  ('work-12-18', 'Time & Work', 'easy',
   $q$A can complete a piece of work in 12 days and B can complete the same work in 18 days. Working together, in how many days will they complete the work?$q$,
   $j$["7.2 days", "7.5 days", "6 days", "8 days"]$j$::jsonb, 0,
   $q$A's one-day work = 1/12 and B's one-day work = 1/18. Together they do 1/12 + 1/18 = (3 + 2)/36 = 5/36 of the work per day. Time taken = 36/5 = 7.2 days.$q$),

  ('work-workers', 'Time & Work', 'easy',
   $q$If 6 workers can build a wall in 10 days, how many days will 12 workers take to build the same wall, working at the same rate?$q$,
   $j$["4 days", "5 days", "6 days", "8 days"]$j$::jsonb, 1,
   $q$Total work = 6 × 10 = 60 worker-days. With 12 workers, time = 60 / 12 = 5 days.$q$),

  ('work-paint', 'Time & Work', 'medium',
   $q$A and B together can paint a room in 6 days. A alone can paint it in 10 days. How many days will B alone take to paint the room?$q$,
   $j$["12 days", "15 days", "18 days", "14 days"]$j$::jsonb, 1,
   $q$B's one-day work = 1/6 − 1/10 = (5 − 3)/30 = 2/30 = 1/15. So B alone takes 15 days.$q$),

  ('work-pipes', 'Time & Work', 'medium',
   $q$One pipe can fill a tank in 12 hours and another pipe can empty it in 18 hours. If both pipes are opened together, how long will it take to fill the tank?$q$,
   $j$["24 hours", "30 hours", "36 hours", "40 hours"]$j$::jsonb, 2,
   $q$Net work per hour = 1/12 − 1/18 = (3 − 2)/36 = 1/36 of the tank. So the tank fills in 36 hours.$q$),

  ('work-remaining', 'Time & Work', 'hard',
   $q$A and B can complete a job in 15 days and 20 days respectively. They work together for 6 days, after which B leaves. In how many more days will A finish the remaining work?$q$,
   $j$["4 days", "4.5 days", "5 days", "5.5 days"]$j$::jsonb, 1,
   $q$Take total work = 60 units. A does 4 units/day and B does 3 units/day. Together in 6 days they finish 6 × 7 = 42 units. Remaining work = 18 units. A finishes it in 18 / 4 = 4.5 days.$q$),

  ('tsd-car', 'Time, Speed & Distance', 'easy',
   $q$A car travels 240 km in 4 hours. What is its average speed?$q$,
   $j$["50 km/h", "55 km/h", "60 km/h", "65 km/h"]$j$::jsonb, 2,
   $q$Speed = Distance / Time = 240 / 4 = 60 km/h.$q$),

  ('tsd-train', 'Time, Speed & Distance', 'easy',
   $q$A train covers 360 km at a uniform speed of 90 km/h. How long does the journey take?$q$,
   $j$["3 hours", "3.5 hours", "4 hours", "4.5 hours"]$j$::jsonb, 2,
   $q$Time = Distance / Speed = 360 / 90 = 4 hours.$q$),

  ('tsd-boat', 'Time, Speed & Distance', 'medium',
   $q$A boat's speed in still water is 12 km/h and the speed of the stream is 3 km/h. How long will it take to travel 45 km downstream?$q$,
   $j$["2.5 hours", "3 hours", "3.5 hours", "4 hours"]$j$::jsonb, 1,
   $q$Downstream speed = 12 + 3 = 15 km/h. Time = 45 / 15 = 3 hours.$q$),

  ('tsd-average-speed', 'Time, Speed & Distance', 'medium',
   $q$A person travels from A to B at 40 km/h and returns along the same route at 60 km/h. What is the average speed for the entire journey?$q$,
   $j$["50 km/h", "48 km/h", "52 km/h", "45 km/h"]$j$::jsonb, 1,
   $q$For equal distances, average speed = 2xy / (x + y) = (2 × 40 × 60) / (40 + 60) = 4,800 / 100 = 48 km/h.$q$),

  ('tsd-trains', 'Time, Speed & Distance', 'hard',
   $q$Two trains, 120 m and 180 m long, run on parallel tracks in opposite directions at 54 km/h and 36 km/h respectively. How long will they take to cross each other completely?$q$,
   $j$["10 seconds", "12 seconds", "15 seconds", "18 seconds"]$j$::jsonb, 1,
   $q$Relative speed = 54 + 36 = 90 km/h = 90 × (5/18) = 25 m/s. Total distance to cover = 120 + 180 = 300 m. Time = 300 / 25 = 12 seconds.$q$),

  ('ages-father-son', 'Problems on Ages', 'easy',
   $q$A father is 3 times as old as his son. If the son is 12 years old, how old is the father?$q$,
   $j$["24 years", "30 years", "36 years", "42 years"]$j$::jsonb, 2,
   $q$Father's age = 3 × 12 = 36 years.$q$),

  ('ages-5-years-ago', 'Problems on Ages', 'easy',
   $q$The sum of the present ages of A and B is 40 years. Five years ago, A was twice as old as B. Find their present ages.$q$,
   $j$["A = 25, B = 15", "A = 24, B = 16", "A = 28, B = 12", "A = 22, B = 18"]$j$::jsonb, 0,
   $q$Five years ago, the sum of their ages was 40 − 10 = 30 years. Let B's age then be x, so A's age then was 2x. Then 3x = 30, giving x = 10. Five years ago A was 20 and B was 10, so today A is 25 and B is 15.$q$),

  ('ages-4-times', 'Problems on Ages', 'medium',
   $q$A man is 4 times as old as his son now. After 10 years, he will be twice as old as his son. What is the son's present age?$q$,
   $j$["5 years", "8 years", "10 years", "6 years"]$j$::jsonb, 0,
   $q$Let the son's present age be x, so the man's age is 4x. After 10 years: 4x + 10 = 2(x + 10). This gives 4x + 10 = 2x + 20, so 2x = 10 and x = 5.$q$),

  ('ages-ratio', 'Problems on Ages', 'medium',
   $q$The present ages of P and Q are in the ratio 4 : 5. After 6 years, the ratio of their ages will become 5 : 6. Find Q's present age.$q$,
   $j$["24 years", "28 years", "30 years", "32 years"]$j$::jsonb, 2,
   $q$Let their present ages be 4x and 5x. Then (4x + 6) / (5x + 6) = 5 / 6. Cross-multiplying: 24x + 36 = 25x + 30, so x = 6. Q's age = 5 × 6 = 30 years.$q$),

  ('ages-father-son-ratio', 'Problems on Ages', 'hard',
   $q$The ratio of the present ages of a father and his son is 7 : 2. After 10 years, the ratio of their ages will become 9 : 4. Find the father's present age.$q$,
   $j$["30 years", "35 years", "40 years", "42 years"]$j$::jsonb, 1,
   $q$Let their present ages be 7x and 2x. Then (7x + 10) / (2x + 10) = 9 / 4. Cross-multiplying: 28x + 40 = 18x + 90, so 10x = 50 and x = 5. Father's age = 7 × 5 = 35 years.$q$),

  ('pnc-pilot', 'Permutations & Combinations', 'easy',
   $q$In how many different ways can the letters of the word PILOT be arranged?$q$,
   $j$["60", "120", "24", "100"]$j$::jsonb, 1,
   $q$PILOT has 5 distinct letters, so the number of arrangements is 5! = 5 × 4 × 3 × 2 × 1 = 120.$q$),

  ('pnc-choose-2', 'Permutations & Combinations', 'easy',
   $q$In how many ways can you choose 2 books out of 5 different books?$q$,
   $j$["20", "10", "15", "25"]$j$::jsonb, 1,
   $q$Choosing 2 books from 5 is 5C2 = (5 × 4) / (2 × 1) = 10.$q$),

  ('pnc-team', 'Permutations & Combinations', 'medium',
   $q$A team of 4 members is to be selected from 6 boys and 4 girls. In how many ways can the team be selected if it must contain exactly 2 girls?$q$,
   $j$["60", "90", "120", "45"]$j$::jsonb, 1,
   $q$Choose 2 girls from 4 in 4C2 = 6 ways, and 2 boys from 6 in 6C2 = 15 ways. Total ways = 6 × 15 = 90.$q$),

  ('pnc-even-numbers', 'Permutations & Combinations', 'medium',
   $q$How many 4-digit even numbers can be formed using the digits 1, 2, 3, 4, 5 without repetition?$q$,
   $j$["24", "36", "48", "60"]$j$::jsonb, 2,
   $q$The last digit must be even, so it can be 2 or 4 (2 choices). The remaining 3 positions are filled from the remaining 4 digits in 4P3 = 4 × 3 × 2 = 24 ways. Total = 2 × 24 = 48.$q$),

  ('pnc-level', 'Permutations & Combinations', 'hard',
   $q$How many words, with or without meaning, can be formed using all the letters of the word LEVEL?$q$,
   $j$["60", "30", "120", "20"]$j$::jsonb, 1,
   $q$LEVEL has 5 letters in which L appears twice and E appears twice. Number of arrangements = 5! / (2! × 2!) = 120 / 4 = 30.$q$),

  ('prob-die-even', 'Probability', 'easy',
   $q$A fair die is rolled once. What is the probability of getting an even number?$q$,
   $j$["1/3", "1/2", "2/3", "1/6"]$j$::jsonb, 1,
   $q$Even numbers on a die are 2, 4, and 6 — 3 favourable outcomes out of 6. Probability = 3/6 = 1/2.$q$),

  ('prob-red-ball', 'Probability', 'easy',
   $q$A bag contains 4 red balls and 6 blue balls. One ball is drawn at random. What is the probability that it is red?$q$,
   $j$["2/5", "3/5", "1/2", "4/6"]$j$::jsonb, 0,
   $q$Total balls = 4 + 6 = 10. Probability of red = 4/10 = 2/5.$q$),

  ('prob-two-coins', 'Probability', 'medium',
   $q$Two fair coins are tossed together. What is the probability of getting at least one head?$q$,
   $j$["1/2", "3/4", "1/4", "2/3"]$j$::jsonb, 1,
   $q$The possible outcomes are HH, HT, TH, TT. Three of these (HH, HT, TH) have at least one head, so the probability is 3/4.$q$),

  ('prob-card', 'Probability', 'medium',
   $q$A card is drawn at random from a well-shuffled pack of 52 cards. What is the probability that it is either a king or a heart?$q$,
   $j$["1/13", "4/13", "1/4", "3/13"]$j$::jsonb, 1,
   $q$There are 4 kings and 13 hearts. The king of hearts is counted in both, so favourable outcomes = 4 + 13 − 1 = 16. Probability = 16/52 = 4/13.$q$),

  ('prob-sum-8', 'Probability', 'hard',
   $q$Two dice are rolled together. What is the probability that the sum of the numbers on them is 8?$q$,
   $j$["1/9", "5/36", "1/6", "7/36"]$j$::jsonb, 1,
   $q$The pairs that sum to 8 are (2,6), (3,5), (4,4), (5,3), and (6,2) — 5 favourable outcomes out of 36. Probability = 5/36.$q$)
on conflict (slug) do update set
  topic = excluded.topic,
  difficulty = excluded.difficulty,
  question = excluded.question,
  options = excluded.options,
  correct_option = excluded.correct_option,
  explanation = excluded.explanation,
  is_active = true;

-- ---------------------------------------------------------------------------
-- Balance the answer key: distribute correct options across A-D.
-- Deterministically rotates each question's options (safe to re-run and
-- idempotent once applied, since the upsert above restores the seed order).
-- ---------------------------------------------------------------------------
do $$
declare
  r record;
  old_opts jsonb;
  new_opts jsonb;
  shift integer;
  i integer;
begin
  for r in
    select id, options, correct_option,
           (row_number() over (order by md5(slug)) - 1) % 4 as target
    from public.questions
  loop
    shift := (r.target - r.correct_option + 4) % 4;
    if shift <> 0 then
      old_opts := r.options;
      new_opts := '[]'::jsonb;
      for i in 0..3 loop
        new_opts := new_opts || jsonb_build_array(old_opts -> ((i - shift + 4) % 4));
      end loop;
      update public.questions
      set options = new_opts, correct_option = r.target
      where id = r.id;
    end if;
  end loop;
end $$;
