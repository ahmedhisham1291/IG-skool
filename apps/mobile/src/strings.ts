// All user-facing text of the phone app lives here (see CLAUDE.md).
// Plain words, sentence case, no exclamation marks, no emoji (docs/DESIGN.md, "Words").
import type { ErrorCode, NewPasswordProblem } from '@ig-skool/shared';

/** Where people write to us (docs/adr/0126); the website names the same address. */
const CONTACT_EMAIL = 'support@ig-skool.com';

export const strings = {
  appName: 'IG-Skool',
  errors: {
    bad_request: 'Something in the form is not right. Check it and try again.',
    unauthenticated: 'Please sign in again.',
    forbidden: 'You do not have access to this.',
    weak_session: 'Finish signing in to continue.',
    not_found: 'We could not find this. It may have been removed.',
    conflict: 'This changed while you were working. Refresh and try again.',
    username_taken: 'This username is taken. Try another one.',
    password_weak:
      'Choose a stronger password: at least 8 characters, with a capital letter and a special character, and without your name.',
    password_leaked:
      'This password has appeared in a data leak, so others can guess it. Choose a different one.',
    consent_required: 'Accept the guardian consent before adding a kid.',
    consent_outdated: 'The guardian consent has changed. Please read it again.',
    code_invalid: 'That code is not right. Check it and try again.',
    code_expired: 'That code has expired or was already used. Ask for a new one.',
    code_locked: 'Too many wrong tries. Ask for a new code.',
    email_code_locked:
      'Too many wrong codes. To keep the account safe, no code works for the next 15 minutes. Then ask for a new code.',
    last_step: 'Keep at least one second step. Add another one before removing this one.',
    unit_test_locked: 'Finish all the lessons in this chapter to open the exam.',
    // The app sells nothing and never hints at where to pay (docs/adr/0127).
    level_too_low: 'This is not possible in the app.',
    too_many_kids: 'This is not possible in the app.',
    plan_elsewhere: 'This is not possible in the app.',
    refund_closed: 'This is not possible in the app.',
    phone_unsupported: 'We cannot send WhatsApp codes to this country yet. Try another number.',
    phone_taken: 'This number already belongs to another account. Use a different number.',
    email_taken: 'This email already belongs to another account. Use a different one.',
    credentials_wrong: 'That number or password is not right. Check both and try again.',
    rate_limited: 'Too many tries. Wait a few minutes and try again.',
    captcha_failed:
      'The robot check was not passed or has expired. Tick it again and try once more.',
    captcha_unavailable:
      'The robot check is not working. The problem is on our side, so trying again will not help right now.',
    email_failed:
      'We could not send the email. The problem is on our side. Please try again in a few minutes.',
    feature_off: 'This is not available yet.',
    not_configured: 'This is not set up on our side yet, so trying again will not help right now.',
    unavailable: 'Our service is being updated. Please try again in a few minutes.',
    network: 'No connection. Check your internet and try again.',
    internal:
      'Something went wrong on our side, and we do not yet know what. Try again in a moment.',
  } satisfies Record<ErrorCode, string>,
  /** What stands with an error message (docs/ERROR_CODES.md). */
  errorNotes: {
    code: (code: string) => `Code: ${code}`,
    /** The address has a line of its own, so that it never breaks at its hyphen. */
    help: `If it keeps happening, send the code below to\n${CONTACT_EMAIL}`,
    signUpDown: 'Our sign-up service is being updated. Please try again in a few minutes.',
    waitMinutes: (minutes: number) =>
      `Too many tries. Wait ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} and try again.`,
  },
  kit: {
    /** A month to pick a day from. */
    calendar: {
      previous: 'Previous month',
      next: 'Next month',
      weekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
      months: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ],
      month: (name: string, year: number) => `${name} ${year}`,
      day: (n: number, month: string) => `${n} ${month}`,
    },
    /** A collapsible heading (docs/adr/0112). */
    disclosure: {
      expand: (title: string) => `${title}, collapsed. Show its contents`,
      collapse: (title: string) => `${title}, expanded. Hide its contents`,
      enter: (title: string) => `Open ${title}`,
    },
    back: 'Back',
    close: 'Close',
    checkAgain: 'Check again',
    dismiss: 'Double tap to dismiss',
    loading: 'Loading',
    password: { show: 'Show password', hide: 'Hide password' },
    strength: {
      label: 'Password strength',
      0: '',
      1: 'Too weak',
      2: 'Weak',
      3: 'Good',
      4: 'Very good',
    },
    errorState: {
      title: 'This did not load',
      offlineTitle: 'You are offline',
      body: 'Something went wrong on our side. Try again in a moment.',
      retry: 'Retry',
    },
    picture: {
      label: (description: string) => (description ? `Picture: ${description}` : 'Picture'),
      failed: 'This picture did not load.',
      retry: 'Load the picture again',
    },
    figure: {
      update: 'This picture cannot be shown right now. Updating the app may help.',
      failed: 'This picture cannot be shown.',
      open: 'Opens the picture full screen',
      title: 'Picture',
      zoomIn: 'Make the picture larger',
      zoomOut: 'Make the picture smaller',
    },
  },
  boundary: {
    title: 'Something went wrong',
    body: 'The app hit a problem it could not handle. Try again; your work is saved.',
    retry: 'Try again',
  },
  integrity: {
    title: 'This phone may not be safe',
    body: 'It looks rooted or jailbroken, so other apps could read what IG-Skool keeps on it. Your account still works, but use a phone without these changes if you can.',
    ok: 'I understand',
  },
  auth: {
    welcome: {
      tagline: 'Maths for Year 7 to Year 12, one lesson at a time.',
      points: [
        'Short lessons with worked examples',
        'Quizzes with a solution after every answer',
        'Exams and grades your parents can follow',
      ],
      createAccount: 'Create a parent account',
      signIn: 'Sign in',
      notConfigured: 'This build is not connected to a server yet.',
    },
    signIn: {
      title: 'Sign in',
      who: 'Who is signing in',
      student: 'Student',
      adult: 'Parent',
      kidCode: 'Code from your parent',
      kidCodeHelp:
        'Ask your parent for a code. They find it in their IG-Skool app: your name, then “Code for a new device”.',
      email: 'Email',
      emailOrNumber: 'Email or WhatsApp number',
      password: 'Password',
      submit: 'Sign in',
      forgot: 'Forgot password',
      replaced:
        'This account was opened on another device, so this one was signed out. Ask your parent for a new code.',
      parentReplaced: 'You were signed out because this account was opened on another device.',
      ended:
        'You were signed out. This happens when the account is opened on another device or its password changes.',
      noAccount: 'New here? Create a parent account',
      codeInvalid:
        'That code did not work. Codes last 10 minutes and work once. Ask your parent for a new one.',
      failedAdult: 'That email or password is not right. Check both and try again.',
    },
    signUp: {
      title: 'Create a parent account',
      subtitle: 'You add your children after this. Their accounts belong to yours.',
      email: 'Email',
      password: 'Password',
      passwordHint:
        'At least 8 characters, with a capital letter and a special character, like ! @ # $ % & * ? - or _.',
      submit: 'Create account',
      or: 'or',
      apple: 'Continue with Apple',
      google: 'Continue with Google',
      haveAccount: 'Already have an account? Sign in',
      terms: 'By creating an account you agree to the terms and the privacy policy.',
      legal: { privacy: 'Privacy policy', terms: 'Terms of use' },
    },
    emailCode: {
      title: 'Check your email',
      subtitle: (email: string) => `We sent a 6-digit code to ${email}.`,
      locked: (minutes: number) =>
        `Too many wrong codes. To keep the account safe, no code works for the next ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}. Then ask for a new code. If you have a password, you can still sign in with it.`,
      otherPassword: 'Your email is confirmed. Choose another password to finish.',
      savePassword: 'Save password',
      code: 'Code from the email',
      submit: 'Confirm email',
      resend: 'Send a new code',
      resendIn: (seconds: number) => `Send a new code in ${seconds} s`,
      sent: 'New code sent',
      wrong: 'That code is not right. Check the email and try again.',
      expired: 'That code has expired. Send a new one.',
    },
    whatsapp: {
      title: 'Add your WhatsApp number',
      subtitle: 'We send a code here each time you sign in, so only you can open your account.',
      number: 'WhatsApp number',
      numberHint: 'With the country code, like +20 100 123 4567.',
      send: 'Send code',
      codeTitle: 'Enter the WhatsApp code',
      codeSubtitle: (masked: string) => `We sent a 6-digit code to ${masked} on WhatsApp.`,
      code: 'Code from WhatsApp',
      verify: 'Verify number',
      changeNumber: 'Change number',
      useAuthenticator: 'Use an authenticator app instead',
      invalidNumber: 'Enter the number with its country code, like +20 100 123 4567.',
    },
    authenticator: {
      title: 'Add an authenticator app',
      subtitle:
        'An app such as Google Authenticator or 1Password makes a new 6-digit code every 30 seconds.',
      stepOne: '1. Add IG-Skool to your authenticator app',
      open: 'Open authenticator app',
      keyLabel: 'Setup key',
      keyHint: 'Or type this key into the app by hand.',
      showQr: 'Show QR code',
      qrTitle: 'Scan with another device',
      qrDescription: 'Point the authenticator app on your other phone at this code.',
      qrLabel: 'QR code for the authenticator app',
      stepTwo: '2. Enter the code the app shows',
      code: 'Code from the app',
      submit: 'Turn on',
      done: 'Authenticator app added',
      useWhatsapp: 'Use WhatsApp instead',
      loading: 'Preparing your setup key',
    },
    twoStep: {
      title: 'Confirm it is you',
      method: 'Second step',
      whatsapp: 'WhatsApp',
      app: 'Authenticator app',
      whatsappBody: (masked: string) => `We will send a 6-digit code to ${masked} on WhatsApp.`,
      whatsappSent: (masked: string) => `We sent a 6-digit code to ${masked}.`,
      appBody: 'Open your authenticator app and enter the 6-digit code for IG-Skool.',
      send: 'Send code',
      resend: 'Send a new code',
      code: '6-digit code',
      submit: 'Verify',
      lost: 'Lost your phone? The school can reset your second step after checking who you are.',
      lostNumber:
        'No longer have this number? Sign out, choose “Forgot password” and take the code by email. You can then add your new number.',
      replaceNumber: 'I no longer have this number',
      signOut: 'Sign out',
      wrong: 'That code is not right. Check it and try again.',
      expired: 'That code has expired. Send a new one.',
      locked:
        'Too many wrong codes. This second step is locked for 10 minutes and you have been signed out.',
      unavailable: 'This second step is not available right now. Use the other one, or try later.',
      unavailableOnly: 'This second step is not available right now. Try again in a few minutes.',
      backToSignIn: 'Back to sign in',
    },
    reset: {
      title: 'Reset your password',
      subtitle: 'We send a 6-digit code to your email.',
      subtitleChoice: 'Choose where we send your 6-digit code.',
      channel: 'Where to send the code',
      whatsapp: 'WhatsApp',
      email: 'Email',
      send: 'Send code',
      codeTitle: 'Choose a new password',
      codeSubtitle: (to: string) => `Enter the code we sent to ${to}, then a new password.`,
      code: 'Code from the email',
      codeWhatsapp: 'Code from WhatsApp',
      password: 'New password',
      submit: 'Save new password',
      done: 'Password changed. Other devices are signed out.',
      sentNeutral: 'If that email has an account, a code is on its way.',
      sentNeutralWhatsapp: 'If that number has an account, a code is on its way.',
      doneSignIn: 'Password changed. Sign in with your new password.',
    },
    emailNotConfirmed: 'Confirm your email first. We sent you a 6-digit code.',
    captcha: {
      label: 'Robot check by Cloudflare',
      tap: 'Tap the box to show you are not a robot.',
      failed: 'The robot check did not load. Check your internet, then load it again.',
      stuck: 'The robot check did not finish. Load it again.',
      blocked: (address: string) => `Blocked: ${address}`,
      reason: (code: string) => `Cloudflare ${code}`,
      retry: 'Load the robot check again',
    },
    webOnly: {
      title: 'Use the web panel',
      body: 'Content and people are managed in the web panel on a computer.',
      signOut: 'Sign out',
    },
    validation: {
      email: 'Enter an email address, like name@example.com.',
      emailOrNumber:
        'Enter your email, or your WhatsApp number with its country code, like +20 100 123 4567.',
      kidCode: 'Enter all 8 digits of the code.',
      passwordRequired: 'Enter your password.',
      code: 'Enter all 6 digits.',
    },
  },
  password: {
    too_short: 'Use at least 8 characters.',
    too_long: 'Use fewer characters: 72 at most.',
    contains_username: 'Leave your username out of the password.',
    contains_email_name: 'Leave the first part of your email out of the password.',
    contains_first_name: 'Leave your first name out of the password.',
    no_uppercase: 'Add a capital letter, A to Z.',
    no_special: 'Add a special character, like ! @ # $ % & * ? - or _.',
    too_easy:
      'Not strong enough yet. Make it longer: add an unrelated word, or more numbers and signs.',
    mismatch: 'The two passwords are not the same. Type it again.',
    repeat: 'Repeat password',
  } satisfies Record<NewPasswordProblem | 'repeat', string>,
  home: {
    greeting: (name: string | null, hour: number) => {
      const part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
      return name ? `${part}, ${name}` : part;
    },
    tabs: {
      learn: 'Learn',
      progress: 'Progress',
      inbox: 'Inbox',
      me: 'Me',
      family: 'Family',
      settings: 'Settings',
      classes: 'Classes',
    },
    account: 'Account',
    security: 'Security',
    signOut: 'Sign out',
    signOutConfirm: 'Sign out of IG-Skool on this device?',
    signOutCancel: 'Stay signed in',
    kidSignOutConfirm: 'Sign out?',
    kidSignOutBody: 'You will need a new code from your parent to sign in again.',
  },
  assessments: {
    pictureOf: (n: number) => `The picture for question ${n}`,
    close: 'Close',
    questionOf: (n: number, total: number) => `Question ${n} of ${total}`,
    /** "2 marks, no calculator": plain words, not a chain of middle dots. */
    facts: (marks: number, calculator: boolean) =>
      `${marks === 1 ? '1 mark' : `${marks} marks`}, ${calculator ? 'calculator allowed' : 'no calculator'}`,
    choices: 'Choices',
    choice: (label: string) => `Choice ${label}`,
    feedback: {
      correct: 'Correct',
      incorrect: 'Not quite',
      no_answer: 'No answer given',
      invalid: 'We could not read that answer',
      precision: 'Right value, wrong rounding. Check the number of figures asked for.',
      wrong_form:
        'Right value, but not in the form asked for. Give your final answer in the form the question asks for; if it asks for none, work it out to one number.',
      missing_unit: 'Add the unit to your answer.',
      wrong_unit: 'That unit is not right for this answer.',
      too_long: 'That answer is too long.',
    },
    solution: 'Worked solution',
    notAnswered: 'Not answered',
    keypad: {
      label: 'Maths keypad',
      answer: 'Your answer',
      placeholder: 'Type your answer',
      preview: 'Preview',
      keyboard: 'Full keyboard',
      useKeypad: 'Use the maths keypad',
      show: 'Show the maths keypad',
      hide: 'Hide the maths keypad',
      tapToAnswer: 'Tap here to answer',
      openHint: 'Brings up the maths keypad',
      keys: {
        fraction: 'Fraction',
        power: 'Power',
        root: 'Square root',
        pi: 'Pi',
        open: 'Open bracket',
        close: 'Close bracket',
        delete: 'Delete',
        point: 'Decimal point',
        minus: 'Minus',
        plus: 'Plus',
        plusMinus: 'Plus or minus',
        comma: 'Comma',
        equals: 'Equals',
        less: 'Less than',
        greater: 'Greater than',
        lessOrEqual: 'Less than or equal to',
        greaterOrEqual: 'Greater than or equal to',
        colon: 'Colon',
        percent: 'Percent',
        degree: 'Degrees',
        times: 'Times',
        divide: 'Divide',
        space: 'Space',
        squared: 'Squared',
        prime: 'Prime mark',
        left: 'Move left',
        right: 'Move right',
        symbols: 'Letters and more signs',
        numbers: 'Numbers',
      },
    },
    /** Help before an answer (docs/adr/0173). */
    help: {
      hint: 'Give me a hint',
      method: 'Show me the method',
      answer: 'Show me the answer',
      hintTitle: 'Hint',
      methodTitle: 'Method',
      removed: (n: number) =>
        n === 1 ? 'One wrong answer is crossed out.' : `${n} wrong answers are crossed out.`,
      none: 'There is no hint for this question. The lesson’s notes can help you.',
      crossedOut: (choice: string) => `${choice}, crossed out`,
      /** After a right answer that needed help (docs/adr/0178). */
      toMistakes:
        'You used a hint, so this question waits in Master My Mistakes. Try it there without one.',
    },
    quiz: {
      title: 'Quiz',
      check: 'Check answer',
      next: 'Next question',
      finish: 'See results',
      answered: (n: number, total: number) => `${n} of ${total} answered`,
      empty: { title: 'No questions yet', body: 'This quiz has no questions yet. Come back soon.' },
      noAccess: 'This quiz is not open to you any more. Ask a parent if this looks wrong.',
    },
    exam: {
      title: 'Exam',
      timeLimit: (minutes: number) => `${minutes} minutes`,
      minutesShort: 'min',
      attempts: (used: number, max: number) => `Attempt ${Math.min(used + 1, max)} of ${max}`,
      attemptsLeft: (n: number) => (n === 1 ? '1 attempt left' : `${n} attempts left`),
      rules: [
        'The timer starts when you tap Start exam and keeps running if you leave the app.',
        'Answer in any order. Flag a question to come back to it.',
        'Your answers are sent when you submit, or automatically when time is up.',
      ],
      /** Solutions after this attempt; or later, where a question may come again (docs/adr/0193). */
      solutionsLast: 'Solutions appear after you submit.',
      solutionsLater:
        'You see your score after you submit. Solutions appear after your last attempt, or with full marks.',
      /** Only for an exam that draws new questions on each try (adr 0115). */
      fresh: 'New questions each try.',
      mistakes: 'A question you get wrong or leave empty waits in Master My Mistakes.',
      /** The grade of each attempt so far (docs/adr/0192). */
      grades: {
        title: 'Your attempts',
        attempt: (n: number) => `Attempt ${n}`,
        hint: 'Opens the results of this attempt',
      },
      start: 'Start exam',
      resume: 'Resume exam',
      resumeNote: 'You have an exam in progress. The timer kept running.',
      noneLeft: 'You have used every attempt at this exam.',
      seeResults: 'See results',
      timer: 'Time left',
      timerValue: (clock: string) => `${clock} left`,
      flag: 'Flag for review',
      unflag: 'Remove flag',
      flagged: 'Flagged',
      previous: 'Previous',
      next: 'Next question',
      reviewSubmit: 'Review and submit',
      questions: 'Questions',
      openNavigator: 'All questions',
      navigatorItem: (n: number, state: string) => `Question ${n}, ${state}`,
      answeredState: 'answered',
      unansweredState: 'not answered',
      flaggedState: 'flagged',
      legend: { answered: 'Answered', unanswered: 'Not answered', flagged: 'Flagged' },
      submit: 'Submit exam',
      confirmTitle: 'Submit your exam?',
      confirmBody: (answered: number, total: number) =>
        `You answered ${answered} of ${total} questions. You cannot change answers after this.`,
      confirmUnanswered: (n: number) =>
        n === 1 ? '1 question has no answer.' : `${n} questions have no answer.`,
      confirmFlagged: (n: number) =>
        n === 1 ? '1 question is flagged.' : `${n} questions are flagged.`,
      keepWorking: 'Keep working',
      timeUp: 'Time is up',
      submittingTitle: 'Sending your answers',
      submittingBody:
        'Your answers are saved on this phone. We keep sending them until they arrive.',
      submitFailed:
        'Your answers are saved on this phone. They are sent automatically when the app opens again, or send them now.',
      retrySubmit: 'Send answers',
      refusedTitle: 'Your exam was not handed in',
      refusedBody:
        'These answers were not accepted, and they are no longer saved on this phone. You can send them once more from here.',
    },
    results: {
      quizTitle: 'Quiz complete',
      examTitle: 'Exam submitted',
      grade: 'Grade',
      score: (score: number, max: number) => `${score} of ${max} marks`,
      correct: (n: number, total: number) => `${n} of ${total} correct`,
      time: 'Time taken',
      duration: (s: number) => `${Math.floor(s / 60)} min ${s % 60} s`,
      questions: 'Questions right',
      marks: 'Marks',
      late: 'This exam reached the server after the time limit, so it does not count for your grade. You can still review it.',
      review: 'Review answers',
      tryAgain: 'Try the quiz again',
      done: 'Back to lesson',
    },
    /** The server has the answers, but the chapter is not shown right now (docs/adr/0137). */
    handedIn: {
      title: 'Your answers are handed in',
      body: 'This chapter is closed for now. Your result will show when it is open again.',
      done: 'Go back',
    },
    /** The report of a finished exam: its first page, before the questions (docs/adr/0186). */
    report: {
      title: 'Exam report',
      student: 'Student',
      date: 'Date',
      mistakes: 'Mistakes to learn from',
      noMistakes: 'Every answer is right. Well done.',
      mistake: (n: number, lesson: string | null) =>
        lesson === null ? `Question ${n}` : `Question ${n}: ${lesson}`,
      mistakeHint: 'Shows the question with the correct answer',
      questions: 'Questions and answers',
    },
    review: {
      title: 'Review',
      filter: 'Show',
      all: 'All',
      wrong: 'To learn from',
      allRight: { title: 'Every answer right', body: 'Nothing to learn from here. Well done.' },
      mark: (awarded: number, max: number) => `${awarded} of ${max}`,
      right: 'Right',
      wrongBadge: 'Wrong',
      lesson: (title: string) => `Lesson: ${title}`,
      lessonHint: 'Opens the lesson that teaches this question',
      correctAnswer: 'Correct answer',
      /** The pages of a long review (docs/adr/0186). */
      pages: {
        range: (from: number, to: number, total: number) =>
          from === to ? `Question ${from} of ${total}` : `Questions ${from} to ${to} of ${total}`,
        previous: 'Previous page',
        next: 'Next page',
      },
      locked: {
        kid: 'Solutions open after your last attempt. See which answers were wrong, then try again.',
        other: 'Worked solutions open after the last attempt or a full-marks attempt.',
        tryAgain: 'Try again',
      },
    },
  },
  dates: {
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
  /** The light and the dark theme (docs/adr/0166). */
  appearance: {
    title: 'Appearance',
    system: 'System',
    light: 'Light',
    dark: 'Dark',
    hint: 'System follows your phone. The app restarts to change its look.',
    later: 'The new look shows the next time you open the app.',
    failed: 'We could not keep this choice on your phone. Try again.',
  },
  /** The study reminder a parent chooses (docs/adr/0164). */
  reminder: {
    title: 'Study reminder',
    off: 'Off',
    everyDay: 'Every day',
    at: (days: string, time: string) => `${days} at ${time}`,
    body: (name: string) => `Choose when ${name}’s phone says it is time to study.`,
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    shortDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    earlier: 'Half an hour earlier',
    later: 'Half an hour later',
    hint: 'A change reaches the phone the next time the app is opened there. Notifications must be allowed on that phone.',
    save: 'Save reminder',
    saveOff: 'Save with no reminder',
    saved: 'Reminder saved',
    turnedOff: 'Reminder turned off',
    push: { title: 'Time for maths', body: 'Your next lesson is waiting.' },
  },
  /** What study earns (docs/adr/0170). */
  rewards: {
    /** Points and the gift a parent promises (docs/adr/0171). The numbers are those of the SQL. */
    points: {
      title: 'Your points',
      total: (n: number) => (n === 1 ? '1 point' : `${n} points`),
      cell: (n: number) => (n === 1 ? 'point' : 'points'),
      earn: 'Earn points for lessons, labs, quizzes and fixed mistakes.',
      arc: 'Points towards your gift',
      toGo: (n: number, gift: string) => `${n} more for “${gift}”`,
      reached: (gift: string) => `You did it: “${gift}” is yours. Your parent has been told.`,
      noGift: 'Ask your parent to promise you a gift for your points.',
      howTitle: 'How to earn points',
      how: [
        ['Finish a lesson', '20'],
        ['Score 70% or more in a quiz', '10'],
        ['Finish a lab', '10'],
        ['Finish the daily challenge', '15'],
        ['Fix a mistake', '5'],
        ['Reach your weekly goal, for each lesson in it', '10'],
        ['Keep a streak: 3, 7, 14, 30, 60 or 100 days', '20 to 1000'],
      ],
      limits:
        'Each lesson, quiz, lab and question earns points once. You can earn up to 200 points a day, and streak rewards come on top.',
      givenTitle: 'Gifts you earned',
    },
    /** For a finished chapter (docs/adr/0175). */
    certificate: {
      title: 'Certificate',
      finished: 'finished every lesson of',
      exam: (pct: string) => `Chapter exam: ${pct}`,
      spoken: (name: string, chapter: string) =>
        `Certificate: ${name} finished every lesson of ${chapter}`,
      foot: (app: string, day: string) => `${app}, ${day}`,
      row: 'Every lesson is finished. See it and share it.',
      share: 'Share the certificate',
      askParent: 'Your parent can share this certificate from their app.',
      failed: 'We could not share the certificate. Try again.',
    },
    gift: {
      rowTitle: (gift: string) => `Gift: ${gift}`,
      readyToGive: 'Reached. Time to give it.',
      sheetTitle: (name: string) => `A gift for ${name}`,
      titleLabel: 'Gift',
      titleHint: 'For example: 100 EGP, a football, a trip to the cinema',
      titleMissing: 'Write what the gift is.',
      wrong: (least: number, most: number) => `Choose a number from ${least} to ${most}.`,
      points: {
        promise: 'Promise a gift for points',
        none: (n: number) => `${n === 1 ? '1 point' : `${n} points`} earned and no gift yet`,
        progress: (have: number, wanted: number) => `${have} of ${wanted} points`,
        body: 'Study and daily streaks earn points. Choose a gift and how many points it takes. You give it yourself: the app never handles money.',
        label: 'Points needed',
        hint: (name: string, have: number) =>
          `${name} has ${have === 1 ? '1 point' : `${have} points`} now. A steady week earns about 200.`,
        reachedBody: (name: string, gift: string) =>
          `${name} has earned “${gift}”. When you have given it, its points are used and you can promise the next one.`,
      },
      /** For days of study in a row (docs/adr/0181). */
      streak: {
        promise: 'Promise a gift for a streak',
        none: (n: number) =>
          n === 0
            ? 'No streak yet and no gift'
            : `${n === 1 ? '1 day' : `${n} days`} and no gift yet`,
        progress: (have: number, wanted: number) => `${have} of ${wanted} days in a row`,
        body: 'Choose a gift and how many days of study in a row it takes. Two days a week may be missed. If the streak ends, the count begins again and the gift waits. You give it yourself: the app never handles money.',
        label: 'Days in a row',
        hint: (name: string, have: number) =>
          have === 0
            ? `${name} has no streak yet. 7 days is a good first goal.`
            : `${name} has a ${have}-day streak now.`,
        reachedBody: (name: string, gift: string) =>
          `${name} has earned “${gift}” with a streak. When you have given it, you can promise the next one.`,
      },
      save: 'Save gift',
      remove: 'Take the gift back',
      reachedTitle: 'Gift reached',
      given: 'I have given it',
      notYet: 'Not yet',
      done: { save: 'Gift saved', remove: 'Gift taken back', give: 'Well done to you both' },
    },
    streak: {
      title: 'Your streak',
      days: (n: number) => (n === 1 ? '1-day streak' : `${n}-day streak`),
      cell: 'day streak',
      start: 'Start a streak',
      doneToday: 'You studied today. Well done.',
      howToday: 'Finish a lesson, a quiz or the daily challenge.',
      kidToday: 'Studied today',
      kidNotToday: 'Not studied yet today',
      best: (n: number) => `Your best so far: ${n === 1 ? '1 day' : `${n} days`}`,
      thisWeek: 'This week',
      restLeft: (n: number) =>
        n === 0
          ? 'No rest days left this week'
          : n === 1
            ? '1 rest day left this week'
            : `${n} rest days left this week`,
      /** Rewards at a number of days (docs/adr/0179); the numbers are STREAK_REWARDS. */
      rewardsTitle: 'Streak rewards',
      names: {
        3: 'Good start',
        7: 'Full week',
        14: 'Two strong weeks',
        30: 'Study champion',
        60: 'Unstoppable',
        100: 'Maths legend',
      },
      inARow: (n: number) => `${n} days in a row`,
      pays: (points: number) => `+${points}`,
      spoken: (name: string, days: number, points: number, earned: boolean) =>
        `${name}, ${days} days in a row, ${points} points${earned ? ', earned' : ''}`,
      /** The gift a parent promised for the streak (docs/adr/0181). */
      gift: (left: number, gift: string) =>
        `${left === 1 ? '1 more day' : `${left} more days`} for “${gift}”`,
      giftTitle: 'Your gift for a streak',
      arc: 'Days towards your gift',
      nextReward: (left: number, points: number) =>
        `${left === 1 ? '1 more day' : `${left} more days`} of study for ${points} points`,
      rulesTitle: 'How it works',
      rules: [
        'A day counts when you finish a lesson, hand in a quiz or an exam with at least one right answer, finish the daily challenge, or fix 3 mistakes.',
        'You may miss two days each week. They are rest days and your streak stays.',
        'A week begins on Sunday.',
        'A streak earns points each time it reaches one of the rewards. A new streak can earn them again.',
      ],
      dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      marks: {
        studied: 'studied',
        rest: 'rest day',
        today: 'today',
        ahead: 'still to come',
        none: 'no study',
      },
    },
  },
  /** One question of each chapter, to find where to begin (docs/adr/0176). */
  placement: {
    title: 'Find your starting point',
    offer: 'A short test shows where to begin.',
    goOn: (answered: number, total: number) => `${answered} of ${total} answered`,
    seeResult: 'See your result',
    intro: (questions: number) =>
      `You get ${questions} questions, one from each chapter that is ready. It takes about ${questions} minutes, and you can stop and go on later.`,
    none: 'No book has enough chapters ready for a test yet.',
    calm: 'It is not an exam: it gives no grade, and nobody expects you to know everything.',
    book: 'Book',
    begin: 'Begin',
    resume: 'Go on where you stopped',
    restart: 'Begin again',
    nothing: 'This book has no questions for a test yet. Choose another book.',
    gone: 'This question is already answered. Close the test and open it again.',
    result: (known: number, total: number) => `You knew ${known} of ${total} chapters`,
    meaning:
      'One question cannot say everything about a chapter, but it is a good place to begin. Every chapter stays open to you.',
    allKnown:
      'You answered every question right. Try the next book, or look for the harder lessons in this one.',
    beginWith: 'Begin with these',
    known: 'You are doing well in these',
    start: (chapter: number) => `Begin with Chapter ${chapter}`,
    again: 'Take the test again',
  },
  /** Five questions a day from finished lessons (docs/adr/0172). */
  challenge: {
    title: 'Daily challenge',
    offer: 'Five questions, about five minutes',
    goOn: (answered: number, total: number) => `${answered} of ${total} answered`,
    doneToday: (right: number, total: number) => `Done today: ${right} of ${total} right`,
    result: (right: number, total: number) => `${right} of ${total} right`,
    arc: 'Right answers in the challenge',
    comeBack: 'Today counts for your streak. Five new questions wait for you tomorrow.',
    gone: 'This question is already answered. Close the challenge and open it again.',
    empty: {
      title: 'Not quite yet',
      body: 'The challenge asks questions from lessons you have finished. Finish a lesson or two and it will start.',
    },
  },
  /** The first-time tour (docs/adr/0196). */
  tour: {
    step: (n: number, total: number) => `Step ${n} of ${total}`,
    skip: 'Skip',
    back: 'Back',
    next: 'Next',
    done: 'Done',
    never: 'Don’t show this again',
    replay: 'Show the app tour',
    replayHint: 'What each part of the app does, step by step',
    kidHome: {
      welcome: {
        title: 'Welcome',
        body: 'This short tour shows you what each part of the app does. Press Next to go on, or Skip to start right away.',
      },
      next: {
        title: 'Your next lesson',
        body: 'Start here every time. This button opens the lesson to do next, or goes on from where you stopped the video.',
      },
      mistakes: {
        title: 'Master My Mistakes',
        body: 'Questions you missed in a quiz or an exam wait here. Master all of them, or choose one chapter. Get one right without a hint and it leaves your list.',
      },
      figures: {
        title: 'Your streak, points and week',
        body: 'Study each day to keep your streak. Lessons, labs, quizzes and mistakes put right earn points. The arc shows how close you are to your goal for the week. Tap a figure to see more.',
      },
      placement: {
        title: 'Not sure where to begin?',
        body: 'Answer one question from each chapter of a book, and the app tells you which chapters to start with.',
      },
      challenge: {
        title: 'Your daily challenge',
        body: 'A few questions each day from lessons you have finished, so that you do not forget them.',
      },
      exam: {
        title: 'Your school exam',
        body: 'Enter the date of your exam. The app counts the days and gives you a plan for each of them.',
      },
      search: {
        title: 'Search',
        body: 'Looking for one topic? Type a word and open its lesson at once.',
      },
      books: {
        title: 'Your books and chapters',
        body: 'Tap a book to see its chapters, and a chapter to see its lessons, its lab and its exam. The chapter exam opens when you have finished every lesson in the chapter.',
      },
      progress: {
        title: 'Progress',
        body: 'Your grades, how far you are in each book, and a report of every exam you finished.',
      },
      inbox: { title: 'Inbox', body: 'News for you arrives here, such as a new lesson.' },
      me: {
        title: 'Me',
        body: 'Choose your notifications and light or dark colours. You can also see this tour again from here.',
      },
    },
    kidLesson: {
      video: {
        title: 'Inside a lesson',
        body: 'Begin with the video at the top. Stop when you like: the app remembers where you were.',
      },
      steps: {
        title: 'What is left to do',
        body: 'A lesson is complete when you have watched its video, if it has one yet, and handed in its quiz once. Your best quiz grade counts.',
      },
      lab: {
        title: 'The lab',
        body: 'Here you learn by doing. The app remembers what you finish, and a finished lab earns 10 points.',
      },
      parts: {
        title: 'Notes, lab and quiz',
        body: 'Tap a part to open it. Read the notes, try the lab, then take the quiz as many times as you like. In a quiz you can ask for a hint.',
      },
      save: {
        title: 'Save a lesson',
        body: 'Tap the bookmark to keep a lesson. Saved lessons are listed on your Learn page.',
      },
    },
    parentHome: {
      welcome: {
        title: 'Welcome',
        body: 'This short tour shows you how to follow your child’s maths. Press Next to go on, or Skip to start right away.',
      },
      figures: {
        title: 'Your family at a glance',
        body: 'What all your children have done so far, added up.',
      },
      kid: {
        title: 'One page for each child',
        body: 'Tap a child to see lessons, grades, exam reports and the questions that need practice, and to make a sign-in code.',
      },
      add: {
        title: 'Add a child',
        body: 'Each child has an account of their own, without an email or a password. You add the child here, then make a code that signs them in on their phone.',
      },
      inbox: {
        title: 'Inbox',
        body: 'News about your children arrives here, such as a finished exam.',
      },
      settings: {
        title: 'Settings',
        body: 'Your security, notifications, and light or dark colours. You can also see this tour again from here.',
      },
    },
    parentKid: {
      code: {
        title: 'Sign your child in',
        body: 'Make a code here and type it on your child’s phone. It works once, for 10 minutes. Make a new one when your child changes phone.',
      },
      reports: {
        title: 'Exam reports',
        body: 'Every exam your child has finished, with each question, the answer given and how it is solved.',
      },
      rewards: {
        title: 'Streak and gifts',
        body: 'See how many days in a row your child has studied, and promise a gift for points or for a streak.',
      },
      weak: {
        title: 'What needs practice',
        body: 'The lessons your child still gets wrong. “All mistakes by chapter” shows every question that waits, chapter by chapter.',
      },
      views: {
        title: 'Progress and attempts',
        body: 'Progress shows each chapter with its lessons and grades. Attempts lists every quiz and exam, newest first.',
      },
      reminder: {
        title: 'A reminder to study',
        body: 'Choose the days and the time, and your child’s phone reminds them.',
      },
    },
  },
  /** Questions a kid got wrong in a quiz, asked again (docs/adr/0160). */
  practice: {
    title: 'Master My Mistakes',
    waiting: (n: number) => (n === 1 ? '1 question to try again' : `${n} questions to try again`),
    /** Above each question: opens the lesson it comes from. */
    lesson: (title: string) => `Lesson: ${title}`,
    lessonHint: 'Opens the lesson. Your round waits here.',
    finish: 'Finish',
    /** The first page: what it is, and which mistakes (docs/adr/0195). */
    start: {
      what: 'What is this?',
      intro:
        'Every question you miss in a quiz or an exam, or need a hint for, waits here. Try it again, read how it is solved, and get it right without a hint to take it off your list.',
      calm: 'Your grades stay as they are.',
      all: 'Master all of them',
      choose: 'Or choose a chapter',
    },
    done: {
      title: (right: number, total: number) => `${right} of ${total} put right`,
      allRight: 'Those questions are off your list. Your grades stay as they are.',
      someLeft: 'The ones you missed, or needed a hint for, stay on your list for another try.',
      arc: 'Put right',
      another: 'Another round',
      back: 'Back to my chapters',
    },
    empty: {
      title: 'Nothing to put right',
      body: 'Questions you miss in a quiz or an exam, or need a hint for, wait here until you get them right without one.',
      back: 'Back to Learn',
    },
    /** After a right answer that needed help (docs/adr/0178). */
    helped:
      'You used a hint, so this question stays on your list. Get it right without one to take it off.',
    gone: 'This question is not on your list any more. Go back and start a new round.',
  },
  learn: {
    continue: {
      resume: 'Continue lesson',
      start: 'Start lesson',
      resumeAt: (time: string) => `Continue at ${time}`,
      next: (section: string) => `Next in ${section}`,
      allDoneTitle: 'Every lesson is done',
      allDoneBody: 'Open a section to review a lesson or try an exam again.',
      arc: 'Lesson progress',
    },
    /** The weekly goal (docs/adr/0163). */
    goal: {
      title: 'This week',
      done: (done: number, goal: number) =>
        `${done} of ${goal} ${goal === 1 ? 'lesson' : 'lessons'} finished`,
      reached: 'Goal reached. Well done.',
      streak: (weeks: number) => `${weeks} weeks in a row`,
      count: (done: number, goal: number) => `${done}/${goal}`,
      cell: 'this week',
      arc: 'Lessons finished this week',
      choose: 'Lessons a week',
      hint: 'A week begins on Sunday. Pick a goal you can keep: small and steady works best.',
    },
    /** Getting ready for an exam at school (docs/adr/0174). */
    exam: {
      title: 'School exam',
      start: 'Exam coming up?',
      startHint: 'See what to do each day until then.',
      countdown: (days: number) =>
        days === 0
          ? 'Your exam is today'
          : days === 1
            ? 'Exam tomorrow'
            : `${days} days to your exam`,
      today: (n: number) => (n === 1 ? 'Today: 1 lesson' : `Today: ${n} lessons`),
      todayDone: 'Today’s lessons are done. Well done.',
      allDone: 'Every lesson is finished. Go over your mistakes and take the chapter exams.',
      revise: 'No new lessons now. Go over your mistakes and take the chapter exams.',
      intro:
        'Tell us when your exam is and which book it covers. We share out the lessons you have left and keep the last days free for going over them.',
      book: 'Book',
      day: 'Day of the exam',
      chosen: (day: string) => `Day of the exam: ${day}`,
      save: 'Make my timetable',
      saved: 'Your timetable is ready',
      left: (days: number, book: string) =>
        days === 0
          ? `Today is your ${book} exam`
          : days === 1
            ? `day to your ${book} exam`
            : `days to your ${book} exam`,
      pace: (lessons: number, perDay: number) => {
        const left = lessons === 1 ? '1 lesson left' : `${lessons} lessons left`;
        if (perDay === 0) return left;
        return `${left}, up to ${perDay === 1 ? '1 lesson' : `${perDay} lessons`} a day`;
      },
      tight:
        'There are more lessons than days for them. Begin with the topics you find hardest, or ask your teacher which chapters are in the exam.',
      todayTitle: 'Today',
      remove: 'Remove this exam',
      removed: 'Exam removed',
    },
    /** Lessons a kid marked to come back to (docs/adr/0162). */
    saved: {
      title: 'Saved lessons',
      count: (n: number) => (n === 1 ? '1 lesson' : `${n} lessons`),
      save: 'Save this lesson',
      remove: 'Remove from saved lessons',
      failed: 'We could not change your saved lessons. Try again.',
      empty: {
        title: 'No saved lessons',
        body: 'Tap the bookmark beside a lesson’s title to find it here before an exam.',
      },
    },
    /** Finding a lesson by its words (docs/adr/0161). */
    search: {
      title: 'Find a lesson',
      label: 'Lesson or topic',
      hint: 'Type a word, such as “fractions” or “area”.',
      none: {
        title: 'No lesson found',
        body: 'Try one word of the topic, or check the spelling.',
      },
    },
    sectionArc: (title: string) => `${title} progress`,
    sectionSubtitle: (done: number, total: number) =>
      `${done} of ${total} ${total === 1 ? 'lesson' : 'lessons'} done`,
    /** A chapter or book with some lessons coming soon (docs/adr/0117). */
    someReady: (done: number, ready: number, planned: number) =>
      `${done} of ${ready} done, ${ready} of ${planned} ready`,
    /** A chapter or book whose lessons are all coming soon. */
    allSoon: (planned: number) =>
      planned === 1 ? 'Coming Soon: 1 lesson' : `Coming Soon: ${planned} lessons`,
    /** A chapter or book that shows recap videos and no lesson yet (docs/adr/0137). */
    recapsOnly: 'Recap videos',
    /** A book unit as a chapter (docs/adr/0112): "Chapter 1: Integers". */
    chapter: (n: number, title: string) => `Chapter ${n}: ${title}`,
    chapterInBook: (book: string, n: number, title: string) => `${book} · Chapter ${n}: ${title}`,
    outline: {
      bookValue: (done: number, total: number) =>
        `${done} of ${total} ${total === 1 ? 'lesson' : 'lessons'} done`,
    },
    recap: {
      covers: (n: number) => (n === 1 ? 'Recap of 1 lesson' : `Recap of ${n} lessons`),
      label: 'Recap video',
      coversHeading: 'This recap covers',
      optional: 'A recap is for review. It is not needed to finish a lesson.',
    },
    videoComing: {
      title: 'Lesson video coming soon',
      body: 'Until it arrives, the recap video below this lesson covers it.',
      bodyNoRecap: 'Until it arrives, use the notes, the quiz and the lab.',
      watchRecap: 'Watch the recap',
    },
    chapterLab: {
      title: 'Chapter lab',
      count: (n: number) => (n === 1 ? '1 lesson lab' : `${n} lesson labs`),
      body: 'Every lesson lab of this chapter, in order.',
      empty: { title: 'No labs yet', body: 'Lesson labs of this chapter appear here.' },
    },
    mistakes: {
      none: {
        title: 'No common mistakes yet',
        body: 'The common mistakes of this lesson are on their way.',
      },
      item: (n: number) => `Mistake ${n}`,
      wrong: 'The wrong way',
      why: 'Why it is wrong',
      right: 'The right way',
    },
    locked: 'Not included',
    lockedNotice: 'These lessons are not included for you.',
    lockedSomeNotice: 'Some lessons are not included for you.',
    lockedLesson: 'Not included for you',
    lesson: {
      done: 'Done',
      doneWithGrade: (grade: string) => `Grade ${grade}`,
      resumeAt: (time: string) => `Continue at ${time}`,
      watched: (pct: string) => `${pct} watched`,
      notStarted: 'Not started',
      /** A lesson with nothing in it yet (docs/adr/0117). */
      comingSoon: 'Coming Soon',
    },
    /** A lesson opened before anything is in it (docs/adr/0117). */
    comingSoon: {
      title: 'This lesson is coming soon',
      body: 'Its video, notes and quiz will appear here when they are ready. Nothing here counts yet.',
      bodyRecap: 'Until then, the recap video of this chapter covers its topic.',
      back: 'Back to the chapter',
    },
    empty: { title: 'Lessons arrive soon', body: 'Your first sections appear here.' },
    sectionEmpty: { title: 'No lessons here yet', body: 'Lessons of this section appear here.' },
    /** A chapter or lesson that tests ask about most, and the training exams (docs/adr/0183). */
    important: 'Important',
    training: {
      done: (done: number, total: number) => `${done} of ${total} exams done`,
      arc: 'Training exams done',
      about: '40 marks, 45 minutes. Every question leads to its lesson.',
    },
    unitTest: {
      heading: 'Chapter exam',
      notStarted: 'Not started',
      inProgress: 'In progress: continue it',
      best: (grade: string) => `Best ${grade}`,
      attemptsLeft: (left: number) => (left === 1 ? '1 attempt left' : `${left} attempts left`),
      noAttemptsLeft: 'No attempts left',
      minutes: (min: number) => `${min} min`,
      lessonsFirst: 'Finish all the lessons of this chapter to open the exam.',
      lessonsDone: (done: number, total: number) => `${done} of ${total} lessons done`,
      line: (parts: string[]) => parts.join(', '),
    },
    backToLearn: 'Back to Learn',
    notFound: {
      title: 'This lesson is not available',
      body: 'It may have been moved or unpublished.',
    },
    tabs: {
      notes: 'Notes',
      mistakes: 'Common mistakes',
      quiz: 'Quiz',
      lab: 'Lab',
      files: 'Files',
      recap: 'Recap',
    },
    tabsLabel: 'Lesson parts',
    noNotes: { title: 'No notes yet', body: 'The notes for this lesson are on their way.' },
    /** The revision card's boxes (docs/adr/0112): what a screen reader says for each. */
    notesCard: {
      formula: (heading: string) => `${heading}, formula box`,
      watchOut: 'Watch out',
    },
    files: {
      title: 'No files yet',
      body: 'Worksheets and links for this lesson appear here.',
    },
    quiz: {
      none: { title: 'No quiz yet', body: 'The quiz for this lesson is on its way.' },
      tries: 'Tries',
      unlimited: 'Unlimited',
      best: 'Best score',
      notYet: 'Not tried yet',
      how: 'You see the worked solution after each answer.',
      fresh: 'New questions each try.',
      start: 'Start quiz',
      again: 'Try the quiz again',
    },
    completion: {
      doneTitle: 'Lesson complete',
      doneBody: (grade: string) => `Your best quiz score is ${grade}.`,
      todoTitle: 'To complete this lesson',
      video: (pct: string, target: string) => `Watch the video: ${pct} of ${target}`,
      videoDone: 'Video watched',
      quiz: 'Finish the quiz once',
      quizDone: 'Quiz finished',
      arc: 'Lesson complete',
    },
    video: {
      label: 'Lesson video',
      play: 'Play video',
      loading: 'Loading the video',
      speed: (rate: string) => `Speed ${rate}`,
      speedHint: 'Changes the playback speed',
      captionsOff: 'Captions off',
      captionsOn: (name: string) => `Captions: ${name}`,
      fullScreen: 'Full screen',
      exitFullScreen: 'Exit full screen',
      noVideo: 'The video for this lesson is on its way.',
      notSetUp: 'Videos are not available yet.',
      locked: 'This lesson is not included for you.',
      failed: 'The video did not load.',
      retry: 'Retry',
      duration: (time: string) => `${time} video`,
      // The mini player over the lesson page (W90).
      mini: {
        expand: 'Back to the video',
        play: 'Play video',
        pause: 'Pause video',
        close: 'Close the small video',
        // Moving and resizing the small video (W130).
        moveHint: 'Drag to move it. Pinch or use its corner to change the size.',
        resize: 'Size of the small video',
        resizeHint: 'Drag the corner to change the size.',
        topLeft: 'Move to the top left',
        topRight: 'Move to the top right',
        bottomLeft: 'Move to the bottom left',
        bottomRight: 'Move to the bottom right',
      },
    },
  },
  // Lesson labs (W41): an interactive page bundled with the app, opened from a lesson.
  labs: {
    title: 'Lab',
    panelTitle: 'Interactive lab',
    panelBody: 'Try the ideas of this lesson step by step. Nothing here counts towards your grade.',
    open: 'Open the lab',
    openAgain: 'Continue the lab',
    progressLabel: 'Lab progress',
    progress: (done: number, total: number) => `${done} of ${total} done`,
    notStarted: 'Not started',
    finished: 'Finished',
    playAgain: 'Play the lab again',
    keptNote: 'What you finish is kept. Come back any time to do the rest.',
    /** The ways to the lab on the lesson, before the quiz and after a weak one (docs/adr/0199). */
    card: {
      start: 'Try the lab',
      startBody: 'Learn it by doing it. Finish the lab to earn 10 points.',
      goOn: 'Go on with the lab',
      toFinish: (progress: string) => `${progress}. Finish it to earn 10 points.`,
      finished: 'Lab finished',
      again: 'Play it again whenever you like.',
      before: {
        title: 'Warm up in the lab first',
        body: 'The questions there make the quiz easier.',
      },
      after: {
        title: 'Go back to the lab',
        body: 'Do a few questions there, then take the quiz again.',
      },
    },
    /** The labs of a chapter on the parent's page. */
    kid: { title: 'Labs' },
    close: 'Close the lab',
    // Android back asks first; the X closes at once (docs/adr/0082).
    leave: {
      title: 'Leave the lab?',
      body: 'What you changed on this page is not kept, but your lab progress is.',
      confirm: 'Leave the lab',
      stay: 'Keep working',
    },
    loading: 'Loading the lab',
    failed: 'The lab stopped. Try again to start it fresh.',
    missing: {
      title: 'This lab is not in your app yet',
      body: 'Update the app to get the newest labs.',
    },
  },
  progress: {
    /** Badges for what is finished (docs/adr/0175). */
    badges: {
      title: 'Badges',
      hint: 'What you have earned, and what comes next',
      earned: 'Earned',
      next: 'Next',
      lessons: (n: number) => (n === 1 ? 'First lesson finished' : `${n} lessons finished`),
      streak: (n: number) => `${n}-day streak`,
      chapterDone: 'Every lesson finished',
      chapterStar: 'Every lesson finished, and 80% or more in the exam',
      chapterNext: 'Finish every lesson',
      arc: 'On the way to this badge',
    },
    title: 'My progress',
    averageGrade: 'Average grade',
    noGrade: 'No grade yet',
    lessonsDone: 'Lessons done',
    lessonsValue: (done: number, total: number) => `${done} of ${total}`,
    gradeArc: 'Average grade',
    sectionSubtitle: (done: number, total: number, grade: string | null) =>
      grade === null ? `${done} of ${total} done` : `${done} of ${total} done, grade ${grade}`,
    unitTestLine: (grade: string | null) =>
      grade === null ? 'Chapter exam: not taken yet' : `Chapter exam: ${grade}`,
    sectionArc: (title: string) => `${title} lessons done`,
    /** Every finished exam with its report (docs/adr/0186). */
    reports: {
      title: 'Exam reports',
      hint: 'Your finished exams, with the correct answers',
      hintFor: (name: string) => `${name}’s finished exams, with the correct answers`,
      empty: {
        title: 'No exam reports yet',
        body: 'After an exam, its report is kept here with the grade, the mistakes and the correct answers.',
      },
    },
    attempts: 'Attempts',
    kind: { quiz: 'Quiz', exam: 'Exam' },
    attemptLine: (kind: string, n: number, max: number | null) =>
      max === null ? `${kind}, attempt ${n}` : `${kind}, attempt ${n} of ${max}`,
    reviewHint: 'Opens the answers and worked solutions',
    open: 'Open',
    late: 'Late',
    lateHint: 'Sent after the time limit, so it does not count.',
    showOlder: 'Show older attempts',
    noAttempts: {
      title: 'No attempts yet',
      body: 'Take a quiz or an exam and it appears here.',
      action: 'Go to lessons',
    },
    empty: {
      title: 'No grades yet',
      body: 'There are no lessons for you yet. Your grades show here after your first quiz.',
    },
  },
  family: {
    home: {
      summary: (kids: number, done: number) =>
        `${kids === 1 ? '1 child' : `${kids} children`}, ${done === 1 ? '1 lesson' : `${done} lessons`} completed`,
      children: 'Your children',
      manage: 'Manage',
      add: 'Add a child',
      stats: {
        children: 'Children',
        lessons: 'Completed',
        average: 'Average',
      },
      empty: {
        title: 'Add your first child',
        body: 'Each child gets their own sign-in, lessons and grades. You see their progress here.',
      },
    },
    kidCard: {
      lessons: (done: number, total: number) => `${done} of ${total} lessons`,
      average: (pct: string) => `Average ${pct}`,
      noGrade: 'No grade yet',
      /** "9 of 27 lessons, average 86%". */
      line: (lessons: string, pct: string | null) =>
        pct === null ? `${lessons}, no grade yet` : `${lessons}, average ${pct}`,
      arc: 'Lessons completed',
      open: (name: string) => `Open ${name}’s progress`,
    },
    activity: {
      never: 'Not started yet',
      today: 'Active today',
      yesterday: 'Active yesterday',
      on: (day: string) => `Last active ${day}`,
    },
    timeSpent: {
      label: 'Time spent',
      none: 'No time yet',
      failed: 'Time spent did not load.',
      lessThanMinute: 'Under a minute',
      minutes: (m: number) => `${m} min`,
      hours: (h: number, m: number) => (m === 0 ? `${h} h` : `${h} h ${m} min`),
      /** "Video 1 h 10 min, 2 exams 25 min." */
      detail: (video: string, exams: number, examTime: string) =>
        exams === 0
          ? `Video ${video}. Quizzes are not timed.`
          : `Video ${video}, ${exams === 1 ? '1 exam' : `${exams} exams`} ${examTime}. Quizzes are not timed.`,
    },
    list: {
      title: 'Children',
      count: (n: number, max: number) => `${n} of ${max} children`,
      full: (max: number) => `A family can have up to ${max} children. Remove one to add another.`,
    },
    consent: {
      title: 'Before you add a child',
      subtitle: 'Please read this once. It explains what we keep and why.',
      version: (version: string) => `Consent version ${version}`,
      changed: 'These words changed while you were adding your child. Please read them again.',
      unavailable: 'The consent text did not load, so a child cannot be added yet. Try again.',
      accept: 'I am this child’s parent or legal guardian, and I agree to the above.',
      continue: 'Continue',
    },
    form: {
      addTitle: 'Add a child',
      addSubtitle: 'Your child signs in with a code from your app.',
      firstName: 'First name',
      firstNameHint: 'Shown to you and your child.',
      username: 'Username',
      usernameHint: '3 to 30 lowercase letters, digits, dots or underscores.',
      schoolYear: 'School year',
      schoolYearHint:
        'You can change it later. Every child can open every book, whatever their year.',
      year: (year: number) => `Year ${year}`,
      add: 'Add child',
      editTitle: 'Edit details',
      save: 'Save changes',
      saved: 'Saved',
      added: (name: string) => `${name} is added`,
      familyFull: 'Your account already has the most children it can have.',
      validation: {
        firstName: 'Enter a first name: letters only, up to 40.',
        schoolYear: 'Choose your child’s school year.',
        username:
          'Use 3 to 30 lowercase letters, digits, dots or underscores, starting with a letter or digit.',
      },
    },
    kid: {
      arc: 'Lessons completed',
      lessons: (done: number, total: number) => `${done} of ${total}`,
      lessonsLabel: 'Lessons',
      averageLabel: 'Average grade',
      noGrade: 'None yet',
      deviceCode: 'Code for a new device',
      views: 'What to show',
      progress: 'Progress',
      attempts: 'Attempts',
      files: 'Files',
      /** The lessons a child still gets questions wrong in (docs/adr/0165). */
      weak: {
        title: 'Needs practice',
        mistakes: (n: number) =>
          n === 1 ? '1 question to put right' : `${n} questions to put right`,
        hint: (name: string) =>
          `${name} can try these again with “Master My Mistakes” on their own phone.`,
      },
      /** The child's mistakes by chapter: the list the child chooses from (docs/adr/0195). */
      mistakes: {
        row: 'All mistakes by chapter',
        intro: (name: string) =>
          `Every question ${name} misses in a quiz or an exam, or needs a hint for, waits in “Master My Mistakes” until ${name} gets it right without a hint.`,
        how: (name: string) =>
          `On their own phone, ${name} can master all of them or choose one chapter. Grades stay as they are.`,
        empty: {
          title: 'Nothing to put right',
          body: (name: string) => `${name} has no questions waiting.`,
        },
      },
      manage: 'Manage',
      edit: 'Edit details',
      remove: (name: string) => `Remove ${name}`,
      removeTitle: (name: string) => `Remove ${name}?`,
      removeBody: 'Their sign-in, progress and grades are deleted for good. This cannot be undone.',
      removeKeep: 'Keep',
      removed: (name: string) => `${name} is removed`,
      noSections: {
        title: 'No lessons yet',
        body: 'Lessons appear here when they are published.',
      },
      noAttempts: {
        title: 'No exams or quizzes yet',
        body: 'Each finished quiz and exam appears here with its answers.',
      },
      more: 'Show more',
      section: (done: number, total: number) => `${done} of ${total}`,
      /** A chapter or book with recap videos only, or with lessons that are coming soon. */
      nothingYet: 'Coming Soon',
      /** A chapter row's grade: the best of its chapter exam (docs/adr/0112). */
      chapterExam: (pct: string) => `Chapter exam ${pct}`,
      consent: {
        title: 'Guardian consent',
        accepted: (day: string) => `You accepted it on ${day}`,
        recorded: (day: string) => `Recorded by IG-Skool on ${day}, with your agreement`,
        show: 'Read what you agreed to',
        hide: 'Hide the text',
      },
      device: {
        title: 'Device',
        signedIn: (since: string) => `Signed in on a device since ${since}`,
        none: 'Not signed in on any device',
        noneHint: 'Show a code for a new device to sign your child in.',
        failed: 'We could not check the device.',
        signOut: 'Sign out this device',
        confirmTitle: (name: string) => `Sign out ${name}’s device?`,
        confirmBody: (name: string) =>
          `Use this for a lost or shared device. ${name} needs a new code from you to sign in again.`,
        keep: 'Keep signed in',
        done: 'Device signed out',
      },
    },
    lesson: {
      completed: (day: string) => `Completed ${day}`,
      watched: (pct: string) => `Video ${pct} watched`,
      notStarted: 'Not started',
      /** A lesson with nothing in it yet (docs/adr/0117). */
      comingSoon: 'Coming Soon',
      grade: 'Lesson grade',
      noLessons: {
        title: 'No lessons in this section',
        body: 'Lessons appear here when they are published.',
      },
      unitTest: (used: number, max: number | null, inProgress: boolean) =>
        inProgress
          ? 'Chapter exam in progress'
          : used === 0
            ? 'Chapter exam not taken yet'
            : max === null
              ? `Chapter exam, ${used} ${used === 1 ? 'attempt' : 'attempts'}`
              : `Chapter exam, ${used} of ${max} attempts used`,
      unitTestLocked: 'Chapter exam locked until all lessons are done',
    },
    device: {
      title: 'Code for a new device',
      subtitle: (name: string) => `${name} types this code to sign in. No password is needed.`,
      idle: 'A fresh code for each sign-in',
      get: 'Show a code',
      again: 'Show a new code',
      code: 'Sign-in code',
      left: (time: string) => `Expires in ${time}`,
      arc: 'Time left',
      waiting: (name: string) => `Waiting for ${name} to sign in`,
      openHint: 'Shows the code',
      signedIn: (name: string) => `${name} is signed in. The code is used up.`,
      expired: (name: string) =>
        `The 10 minutes are over. This code no longer works. ${name} needs a new one to sign in.`,
      done: 'Done',
      rules: (name: string) =>
        `The code works once, for ${name} only, for 10 minutes. Signing in on a new device signs the old one out.`,
      share: 'Share code',
      useHere: 'Use on this phone',
      useHereTitle: 'Use the code on this phone?',
      useHereBody: (name: string) =>
        `You will be signed out of this phone, and ${name} will be signed in here. Sign in again with your own account when you need it.`,
      useHereConfirm: (name: string) => `Sign ${name} in here`,
      useHereCancel: 'Cancel',
    },
  },
  settings: {
    title: 'Settings',
    profile: 'Profile',
    security: 'Security',
    /** WhatsApp is named only while it is offered or the parent still has a number (W170). */
    securityHint: (whatsapp: boolean, secondStep: boolean) =>
      !secondStep
        ? 'Your password and where you are signed in'
        : whatsapp
          ? 'Password, WhatsApp number and authenticator app'
          : 'Password and authenticator app',
    children: 'Children',
    notifications: 'Notifications',
    legal: 'Legal',
    privacy: 'Privacy policy',
    terms: 'Terms of use',
    account: 'Account',
    deleteFamily: 'Delete family account',
    delete: {
      title: 'Delete family account',
      subtitle: 'This deletes your account and every child in it.',
      points: (whatsapp: boolean, secondStep: boolean) => [
        'Every child’s sign-in, progress, answers and grades',
        whatsapp
          ? 'Your sign-in, WhatsApp number and notification settings'
          : secondStep
            ? 'Your sign-in, second step and notification settings'
            : 'Your sign-in and notification settings',
      ],
      lose: 'What is deleted',
      cannotUndo: 'This cannot be undone. Nothing can be recovered afterwards.',
      type: 'Type DELETE to confirm',
      typeHint: 'Capital or small letters both work.',
      submit: 'Delete family account',
      deleted: 'Your family account is deleted',
    },
  },
  inbox: {
    title: 'Inbox',
    unread: (n: number) => (n === 1 ? '1 new message' : `${n} new messages`),
    upToDate: 'You are up to date.',
    markAll: 'Mark all as read',
    more: 'Show more',
    unreadLabel: 'Unread',
    tabBadge: (n: number) => (n > 9 ? '9+' : String(n)),
    today: (time: string) => `Today, ${time}`,
    empty: {
      title: 'Nothing new',
      body: 'New lessons, files and exam results appear here.',
    },
    kinds: {
      lesson_published: 'New lesson',
      attachment_added: 'New file',
      exam_result: 'Exam result',
      kid_signed_in: 'New device',
      kid_added: 'Child added',
      kid_code_made: 'Sign-in code',
      gift_reached: 'Gift reached',
      password_changed: 'Your account',
      number_changed: 'Your account',
      email_changed: 'Your account',
      new_device: 'Your account',
    },
    push: {
      askTitle: 'Turn on notifications',
      ask: {
        parent: 'Hear when your child finishes an exam or gets a new file. No marketing, ever.',
        kid: 'Hear when a new lesson or file arrives and when your exam result is ready.',
        teacher: 'Hear when something in your classes needs you.',
      },
      askAfterKid: (name: string) =>
        `Hear when ${name} finishes an exam or gets a new file. No marketing, ever.`,
      turnOn: 'Turn on',
      notNow: 'Not now',
      blocked: 'Notifications are off for IG-Skool in your phone settings.',
      openSettings: 'Open settings',
    },
    prefs: {
      push: 'Push notifications',
      pushOn: 'On this phone',
      pushOffDevice: 'Off in your phone settings',
      pushAsk: 'Not turned on yet on this phone',
      pushNoDevice: 'Not available on this device',
      weeklyEmail: 'Weekly email',
      weeklyEmailHint: 'A summary for each child, Sundays at 18:00',
    },
  },
  security: {
    title: 'Security',
    subtitle: 'Your password, your second step and where you are signed in.',
    subtitlePassword: 'Your password and where you are signed in.',
    cancel: 'Cancel',
    currentWrong: 'Your current password is not right. Check it and try again.',
    samePassword: 'This is your password already. Choose a different one.',
    reauthenticate: 'For safety, sign out and sign in again, then change your password.',
    password: {
      title: 'Password',
      body: 'Changing it signs you out on every other device.',
      current: 'Current password',
      next: 'New password',
      submit: 'Change password',
      saved: 'Password changed. You are signed out on every other device.',
    },
    email: {
      title: 'Email',
      body: 'Where we send reset codes and news about your account.',
      change: 'Change email address',
      changeTitle: 'Change your email',
      changeBody:
        'We send a 6-digit code to the new address. Your old one stays until you enter it.',
      next: 'New email',
      send: 'Send code',
      codeBody: (email: string) => `We sent a 6-digit code to ${email}.`,
      code: 'Code from the email',
      submit: 'Change email',
      same: 'This is already your email.',
      saved: 'Email changed. You are signed out on every other device.',
    },
    methods: {
      title: 'Second step',
      body: 'The code you give after your password. Keep at least one.',
      totp: 'Authenticator app',
      whatsapp: 'WhatsApp',
      remove: 'Remove',
      removeHint: 'Asks before removing',
      addTotp: 'Add an authenticator app',
      addWhatsapp: 'Add a WhatsApp number',
      change: 'Change WhatsApp number',
      added: 'Authenticator app added.',
      numberSaved: 'WhatsApp number saved.',
      removeTotpTitle: 'Remove the authenticator app?',
      removeWhatsappTitle: 'Remove the WhatsApp number?',
      removeBody: 'You will sign in with your other second step.',
    },
    sessions: {
      title: 'Sessions',
      body: 'Sign out on every phone and browser, this one included.',
      everywhere: 'Sign out everywhere',
      confirmTitle: 'Sign out everywhere?',
      confirmBody:
        'Every session ends, this one too. You will need your password and a code again.',
    },
  },
  attachments: {
    kind: { pdf: 'PDF', image: 'Image', link: 'Link' },
    /** "PDF, 1.2 MB, added 6 Dec" or "Link, added 5 Dec". */
    meta: (kind: string, size: string | null, day: string) =>
      size === null ? `${kind}, added ${day}` : `${kind}, ${size}, added ${day}`,
    hint: { file: 'Opens in the viewer', link: 'Opens in your browser' },
    opening: 'Opening…',
    openFailed: 'This file did not open. Try again.',
    viewer: {
      close: 'Close the file',
      loading: 'Opening the file',
      pages: (n: number) => (n === 1 ? '1 page' : `${n} pages`),
      pdf: (name: string) => `${name}, PDF`,
    },
    remove: {
      label: (name: string) => `Remove ${name}`,
      title: (name: string) => `Remove ${name}?`,
      body: 'Students no longer see it. A file is deleted for good.',
      confirm: 'Remove',
      keep: 'Keep it',
      done: 'Removed',
    },
    add: 'Add a file',
    empty: {
      kid: {
        title: 'No files yet',
        body: 'Files and links sent to this kid appear here.',
      },
      class: {
        title: 'No files for this class yet',
        body: 'Add a worksheet or a link and every kid in the class sees it.',
      },
    },
    form: {
      title: 'Add a file',
      subtitle: 'Share a worksheet, a picture or a link with a class or one kid.',
      mode: { label: 'File or link', file: 'File', link: 'Link' },
      pickTitle: 'Choose a PDF or an image',
      fileHint: 'PDF, PNG or JPEG, up to 20 MB.',
      pick: 'Choose file',
      change: 'Choose another file',
      link: 'Link',
      linkHint: 'A web address that starts with https://',
      lesson: 'Lesson',
      chooseLesson: 'Choose a lesson',
      who: 'Who sees it',
      chooseWho: 'Choose a class or a kid',
      whoHint: 'Everyone in a class, or one kid.',
      everyone: (className: string) => `Everyone in ${className}`,
      kidIn: (kid: string, className: string) => `${kid}, ${className}`,
      kidCount: (n: number) => (n === 1 ? '1 kid' : `${n} kids`),
      note: 'Note',
      noteHint: 'Optional. Say what to do with it.',
      addFile: 'Add file',
      addLink: 'Add link',
      addedFile: 'File added',
      addedLink: 'Link added',
      back: 'Go back',
      noClasses: {
        title: 'No classes yet',
        body: 'Files go to your classes. An admin adds you to them.',
      },
      noLessons: {
        title: 'No lessons yet',
        body: 'Files belong to a lesson. Lessons appear once published.',
      },
      errors: {
        noFile: 'Choose a file to add.',
        type: 'Choose a PDF, PNG or JPEG file.',
        size: 'This file is larger than 20 MB. Choose a smaller one.',
        empty: 'This file is empty. Choose another one.',
        url: 'Enter a link that starts with https://',
        lesson: 'Choose a lesson.',
        target: 'Choose a class or a kid.',
        note: 'Keep the note under 1,000 characters.',
        limit: 'You have added the most files for today. Try again tomorrow.',
        forbidden: 'You can add files only for your own classes and kids.',
        rejected: 'This file or link was not accepted. Check it and try again.',
      },
    },
  },
  teaching: {
    classes: {
      title: 'Classes',
      empty: {
        title: 'No classes yet',
        body: 'An admin adds you to your classes. They appear here.',
      },
      hidden: {
        title: 'Nothing here for this account',
        body: 'This app is for parents and students.',
      },
      off: { title: 'Teacher mode is off', body: 'Use the web panel to see your classes for now.' },
      heading: 'Your classes',
      classSubtitle: (kids: number, grade: string | null) =>
        `${kids === 1 ? '1 kid' : `${kids} kids`}, ${grade === null ? 'no grade yet' : `grade ${grade}`}`,
      arc: (name: string) => `${name}, lessons done`,
    },
    summary: {
      averageGrade: 'Average grade',
      noGrade: 'No grade yet',
      kids: 'Kids',
      lessonsDone: 'Lessons done',
      active: 'Active this week',
      of: (n: number, total: number) => `${n} of ${total}`,
    },
    class: {
      views: 'Class views',
      tabs: { kids: 'Kids', lessons: 'Lessons', files: 'Files' },
      notFound: { title: 'This class is not available', body: 'It may have been removed.' },
      back: 'Back to classes',
      noKids: { title: 'No kids in this class yet', body: 'An admin adds kids to the class.' },
      noLessons: { title: 'No lessons yet', body: 'Lessons appear here once they are published.' },
      kidSubtitle: (done: number, total: number, grade: string | null) =>
        grade === null ? `${done} of ${total} done` : `${done} of ${total} done, grade ${grade}`,
      kidCount: (n: number) => (n === 1 ? '1 kid' : `${n} kids`),
      kidArc: (name: string) => `${name}, lessons done`,
      lessonSubtitle: (done: number, kids: number, grade: string | null) =>
        grade === null ? `${done} of ${kids} done` : `${done} of ${kids} done, average ${grade}`,
      lessonArc: (title: string) => `${title}, kids done`,
      addFile: 'Add a file for this class',
    },
    kid: {
      views: 'Kid views',
      tabs: { lessons: 'Lessons', attempts: 'Attempts', files: 'Files' },
      notFound: { title: 'This kid is not available', body: 'They may have left your classes.' },
      lessonLine: {
        done: 'Done',
        watched: (pct: string) => `Video ${pct} watched`,
        notStarted: 'Not started',
        quiz: (pct: string) => `quiz ${pct}`,
      },
      noAttempts: {
        title: 'No attempts yet',
        body: 'Quizzes and exams this kid takes appear here.',
      },
      noLessons: { title: 'No lessons yet', body: 'Lessons appear here once they are published.' },
      addFile: 'Add a file for this kid',
    },
  },
  gallery: {
    title: 'Gallery',
    subtitle: 'Every kit component and screen state, with mock data.',
  },
} as const;
