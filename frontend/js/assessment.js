/* =========================================
   RIYAD SALIHEN — ISLAMIC KNOWLEDGE QUIZ
   Question bank and quiz engine
========================================= */

let quizBank = [];

/* =========================================
   QUIZ ENGINE
========================================= */

document.addEventListener("DOMContentLoaded", async () => {
  let questionLimit = 10;

  try {
    const response = await fetch("./data/quiz-questions.json");
    if (!response.ok) throw new Error("Question bank could not be loaded.");

    const bankData = await response.json();
    quizBank = bankData.questions;
    questionLimit = Number(bankData.settings?.questionsPerAttempt) || 10;
  } catch (error) {
    console.error("Quiz question bank error:", error);
    alert("The quiz questions could not be loaded. Please refresh and try again.");
    return;
  }
  const $ = id => document.getElementById(id);

  const category = $("quiz-category");
  const subjectChoice = $("subject-choice");
  const subject = $("quiz-subject");
  const language = $("quiz-language");

  const setup = $("quiz-setup");
  const play = $("quiz-play");
  const results = $("quiz-results");

  const questionText = $("quiz-question");
  const answersBox = $("quiz-answers");
  const feedback = $("quiz-feedback");
  const validation = $("quiz-validation");

  let questions = [];
  let current = 0;
  let selectedAnswers = [];
  let currentLanguage = "en";

  const labels = {
    en: {
      question: "Question",
      correct: "Correct!",
      incorrect: "Not quite.",
      previous: "Previous",
      next: "Next question →",
      finish: "See my results",
      unanswered: "Please select an answer before continuing.",
      score: "You scored",
      excellent: "Excellent work!",
      good: "Good effort!",
      keepPractising: "Keep practising!",
      correctAnswer: "Correct answer:",
      yourAnswer: "Your answer:",
      explanation: "Explanation:",
      retry: "Try Again",
      choose: "Choose Another Quiz"
    },
    ar: {
      question: "السؤال",
      correct: "إجابة صحيحة!",
      incorrect: "ليست الإجابة الصحيحة.",
      previous: "السابق",
      next: "السؤال التالي ←",
      finish: "عرض النتيجة",
      unanswered: "يرجى اختيار إجابة قبل المتابعة.",
      score: "نتيجتك",
      excellent: "أحسنت!",
      good: "جهد طيب!",
      keepPractising: "واصل التدريب!",
      correctAnswer: "الإجابة الصحيحة:",
      yourAnswer: "إجابتك:",
      explanation: "التوضيح:",
      retry: "حاول مرة أخرى",
      choose: "اختر اختباراً آخر"
    }
  };

  function text(item, key) {
    return currentLanguage === "ar" ? (key === "en" ? item.ar : item[key + "Ar"]) : item[key];
  }

  function updateCategory() {
    subjectChoice.hidden = category.value !== "subject";
  }

  function startQuiz() {
    const level = document.querySelector('input[name="quiz-level"]:checked').value;

    currentLanguage = language.value;

    questions = quizBank.filter(item =>
      item.level === level &&
      (category.value === "general" || item.subject === subject.value)
    );

    if (!questions.length) {
      alert("No questions are available for this selection yet.");
      return;
    }

    questions = [...questions].sort(() => Math.random() - 0.5).slice(0, questionLimit);
    selectedAnswers = Array(questions.length).fill(null);
    current = 0;

    setup.hidden = true;
    results.hidden = true;
    play.hidden = false;

    play.dir = currentLanguage === "ar" ? "rtl" : "ltr";
    results.dir = currentLanguage === "ar" ? "rtl" : "ltr";

    $("previous-question").textContent = labels[currentLanguage].previous;
    renderQuestion();
  }

  function renderQuestion() {
    const item = questions[current];
    const words = labels[currentLanguage];

    $("quiz-counter").textContent =
      `${words.question} ${current + 1} / ${questions.length}`;

    $("quiz-progress").style.width =
      `${((current + 1) / questions.length) * 100}%`;

    $("quiz-topic-label").textContent =
      currentLanguage === "ar" ? item.subject : item.subject.toUpperCase();

    $("quiz-level-label").textContent =
      currentLanguage === "ar"
        ? ({beginner:"مبتدئ", intermediate:"متوسط", advanced:"متقدم"}[item.level])
        : item.level;

    questionText.textContent = text(item, "en");
    questionText.dir = currentLanguage === "ar" ? "rtl" : "ltr";

    answersBox.innerHTML = "";

    item.options.forEach((option, index) => {
      const label = document.createElement("label");
      label.className = "quiz-answer-option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = "quiz-answer";
      input.value = index;
      input.checked = selectedAnswers[current] === index;

      const span = document.createElement("span");
      span.textContent = currentLanguage === "ar"
        ? item.optionsAr[index]
        : option;

      label.append(input, span);
      answersBox.appendChild(label);

      input.addEventListener("change", () => {
        selectedAnswers[current] = index;
        feedback.hidden = true;
        feedback.textContent = "";
        validation.hidden = true;
        validation.textContent = "";
      });
    });

    feedback.hidden = true;
    feedback.textContent = "";
    validation.hidden = true;
    validation.textContent = "";

    $("previous-question").disabled = current === 0;

    const nextButton = $("next-question");
    nextButton.textContent = current === questions.length - 1
      ? words.finish
      : words.next;
  }

  function showFeedback() {
    const item = questions[current];
    const chosen = selectedAnswers[current];
    const correct = chosen === item.answer;
    const words = labels[currentLanguage];

    feedback.hidden = false;
    feedback.textContent = correct
      ? `${words.correct} ${text(item, "explanation")}`
      : `${words.incorrect} ${words.correctAnswer} ${currentLanguage === "ar" ? item.optionsAr[item.answer] : item.options[item.answer]}. ${text(item, "explanation")}`;

    feedback.style.color = correct ? "#245b38" : "#9a4a32";
    feedback.style.marginTop = "18px";
    feedback.style.lineHeight = "1.7";
    feedback.style.fontWeight = "600";
  }

  function nextQuestion() {
    if (selectedAnswers[current] === null) {
      validation.textContent = labels[currentLanguage].unanswered;
      validation.hidden = false;
      validation.classList.remove("quiz-validation-show");
      void validation.offsetWidth;
      validation.classList.add("quiz-validation-show");
      return;
    }

    if (current < questions.length - 1) {
      current++;
      renderQuestion();
    } else {
      showResults();
    }
  }

  function previousQuestion() {
    if (current > 0) {
      current--;
      renderQuestion();
    }
  }

  function showResults() {
    play.hidden = true;
    results.hidden = false;

    const score = questions.reduce((total, item, index) =>
      total + (selectedAnswers[index] === item.answer ? 1 : 0), 0
    );

    const percentage = Math.round((score / questions.length) * 100);
    const words = labels[currentLanguage];

    $("result-heading").textContent =
      percentage >= 80 ? words.excellent :
      percentage >= 50 ? words.good : words.keepPractising;

    $("result-score").textContent =
      `${words.score}: ${score} / ${questions.length} (${percentage}%)`;

    $("result-summary").textContent =
      currentLanguage === "ar"
        ? `أجبت إجابة صحيحة عن ${score} من ${questions.length} أسئلة. راجع إجاباتك وتعلم من التوضيحات.`
        : `You answered ${score} out of ${questions.length} questions correctly. Review your answers and learn from the explanations.`;

    const review = $("quiz-review");
    review.innerHTML = "";

    questions.forEach((item, index) => {
      const correct = selectedAnswers[index] === item.answer;
      const card = document.createElement("article");
      card.className = "quiz-review-item";

      const heading = document.createElement("h3");
      heading.textContent = `${index + 1}. ${text(item, "en")}`;

      const yourAnswer = document.createElement("p");
      yourAnswer.textContent = `${words.yourAnswer} ${
        currentLanguage === "ar"
          ? item.optionsAr[selectedAnswers[index]]
          : item.options[selectedAnswers[index]]
      }`;

      const correctAnswer = document.createElement("p");
      correctAnswer.textContent = `${words.correctAnswer} ${
        currentLanguage === "ar"
          ? item.optionsAr[item.answer]
          : item.options[item.answer]
      }`;

      const explanation = document.createElement("p");
      explanation.textContent = `${words.explanation} ${text(item, "explanation")}`;

      card.style.borderLeft = correct ? "4px solid #398052" : "4px solid #c0392b";
      if (currentLanguage === "ar") {
        card.style.borderLeft = "0";
        card.style.borderRight = correct ? "4px solid #398052" : "4px solid #c0392b";
      }
      card.append(heading, yourAnswer, correctAnswer, explanation);
      review.appendChild(card);
    });

    $("retry-quiz").textContent = words.retry;
    $("new-quiz").textContent = words.choose;

    results.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetQuiz() {
    results.hidden = true;
    play.hidden = true;
    setup.hidden = false;
    play.dir = "ltr";
    results.dir = "ltr";
  }

  category.addEventListener("change", updateCategory);
  $("start-quiz").addEventListener("click", startQuiz);
  $("next-question").addEventListener("click", nextQuestion);
  $("previous-question").addEventListener("click", previousQuestion);
  $("exit-quiz").addEventListener("click", resetQuiz);
  $("retry-quiz").addEventListener("click", startQuiz);
  $("new-quiz").addEventListener("click", resetQuiz);

  updateCategory();
});
