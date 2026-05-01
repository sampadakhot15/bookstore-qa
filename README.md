# bookstore-qa
Test suite for DemoQA Book store with POM, reusable fixtures, and CI-ready execution using playwright and Typescript

** Clone the repositary **

git clone https://github.com/sampadakhot15/bookstore-qa.git
For windows (powershell)
cd .\bookstore-qa\
For Mac:
cd bookstore-qa/

** Install dependencies **
npm install

** install browsers in case if you've not installed browsers before **
npx playwright install

** Run tests **
npm run test

** assumptions **
Assuming that tests will run on chrome.

** Notes **

I have added SlowMo in the launchOptions in config.ts because https://demoqa.com/books
 was showing a lot of ads and was taking longer to load.
This does not need to be added in the QA or SIT environments.

About negative tests https://restful-booker.herokuapp.com/booking 
I have added negative tests to check conditions mentioned below but the API returns 200 instead of error code. so i checks are done against 200 as that was the only option.
1. TotalPrice is a string instead of a number
2. Totalprice is negative
3. Invalid date format for check in and check out dates
4. Check In date > check out
5. depositpaid is a string instead of Boolean 

AI based API testing:
I generated plan.md file using playwright Agent
It created seed.spec.ts file
I am unable to progress further because of the copilot plan upgrade issue
