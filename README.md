# Times Table Quiz

## Overview
The Times Table Quiz is a web application designed to help users practice their multiplication skills through an interactive quiz format. Users will answer a series of multiplication questions within a set time limit, receiving immediate feedback based on their response time.

## Features
- **Multiplication Questions**: Users will be presented with random multiplication questions.
- **Timer**: Each question must be answered within 10 seconds.
- **Emoji Feedback**: Users receive feedback based on how quickly they answer:
  - Happy face emoji for answers within 5 seconds.
  - Sad face emoji for answers between 5 and 10 seconds.
  - Angry face emoji for answers that take longer than 10 seconds.
- **Results Tracking**: The application tracks the user's performance over 10 questions, displaying the number of correct answers and the time taken for each question.

## Project Structure
```
times-table-quiz
├── src
│   ├── index.html          # HTML structure for the quiz interface
│   ├── main.ts             # Entry point of the application
│   ├── components          # Contains all the components for the quiz
│   │   ├── Quiz.ts         # Manages the quiz process
│   │   ├── Question.ts     # Represents a single multiplication question
│   │   ├── Timer.ts        # Handles the countdown logic
│   │   ├── EmojiFeedback.ts # Displays emoji feedback based on response time
│   │   └── Results.ts      # Displays final quiz results
│   ├── services            # Contains services for question generation and result storage
│   │   ├── questionGenerator.ts # Generates random multiplication questions
│   │   └── resultStorage.ts      # Handles storing and retrieving quiz results
│   ├── types               # Contains types and interfaces for type safety
│   │   └── index.ts
│   └── styles              # CSS styles for the application
│       └── main.css
├── package.json            # npm configuration file
├── tsconfig.json           # TypeScript configuration file
├── vite.config.ts          # Vite configuration file
└── README.md               # Project documentation
```

## Setup Instructions
1. Clone the repository to your local machine.
2. Navigate to the project directory.
3. Install the dependencies using npm:
   ```
   npm install
   ```
4. Start the development server:
   ```
   npm run dev
   ```
5. Open your browser and go to `http://localhost:3000` to access the quiz.

## Usage
- Follow the on-screen instructions to answer the multiplication questions.
- Keep an eye on the timer and try to answer as quickly as possible to receive the best feedback.
- Review your results at the end of the quiz to see how well you performed.

## Contributing
Contributions are welcome! Please feel free to submit a pull request or open an issue for any suggestions or improvements.