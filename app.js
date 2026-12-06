(() => {
  "use strict";

  const questions = window.QUESTIONS;
  const storageKey = "nihongo-practice-week01-v1";
  const labels = { verb: "動詞變化", time: "時間讀法", question: "疑問句", particle: "助詞" };
  const $ = (id) => document.getElementById(id);
  const filter = $("filter");
  const answerBox = $("answer-box");
  const rateActions = $("rate-actions");
  const state = loadState();
  let currentId = state.currentId || questions[0].id;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      return {
        ratings: saved.ratings && typeof saved.ratings === "object" ? saved.ratings : {},
        currentId: typeof saved.currentId === "string" ? saved.currentId : null
      };
    } catch {
      return { ratings: {}, currentId: null };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ratings: state.ratings, currentId }));
    } catch {
      // Private browsing or disabled storage: the current session still works.
    }
  }

  function visibleQuestions() {
    if (filter.value === "all") return questions;
    if (filter.value === "retry") return questions.filter((item) => state.ratings[item.id] === "retry");
    return questions.filter((item) => item.category === filter.value);
  }

  function render() {
    const known = questions.filter((item) => state.ratings[item.id] === "known").length;
    const retry = questions.filter((item) => state.ratings[item.id] === "retry").length;
    $("known-count").textContent = String(known);
    $("retry-count").textContent = String(retry);
    $("unseen-count").textContent = String(questions.length - known - retry);

    const list = visibleQuestions();
    const isEmpty = list.length === 0;
    $("card").hidden = isEmpty;
    $("empty").hidden = !isEmpty;
    if (isEmpty) return;

    let index = list.findIndex((item) => item.id === currentId);
    if (index < 0) {
      index = 0;
      currentId = list[0].id;
      saveState();
    }
    const item = list[index];
    answerBox.open = false;
    rateActions.hidden = true;
    $("category").textContent = `${labels[item.category]} · ${item.id.toUpperCase()}`;
    $("position").textContent = `${index + 1} / ${list.length}`;
    $("progress-fill").style.width = `${((index + 1) / list.length) * 100}%`;
    $("status").textContent = state.ratings[item.id] === "known" ? "已標記：我會了" : state.ratings[item.id] === "retry" ? "已標記：再練一次" : "先想一想，再點開答案";
    $("prompt").textContent = item.prompt;
    $("context").textContent = item.context;
    $("answer").textContent = item.answer;
    $("explanation").textContent = item.explanation;
    $("previous").disabled = index === 0;
    $("next").disabled = index === list.length - 1;
  }

  function move(step) {
    const list = visibleQuestions();
    const index = list.findIndex((item) => item.id === currentId);
    const next = list[index + step];
    if (!next) return;
    currentId = next.id;
    saveState();
    render();
    $("practice-title").focus();
  }

  function rate(value) {
    const list = visibleQuestions();
    const index = list.findIndex((item) => item.id === currentId);
    const nextId = list[index + 1]?.id;
    state.ratings[currentId] = value;
    if (nextId && (filter.value !== "retry" || nextId !== currentId)) currentId = nextId;
    saveState();
    render();
    $("practice-title").focus();
  }

  answerBox.addEventListener("toggle", () => {
    rateActions.hidden = !answerBox.open;
  });
  filter.addEventListener("change", render);
  $("previous").addEventListener("click", () => move(-1));
  $("next").addEventListener("click", () => move(1));
  $("retry").addEventListener("click", () => rate("retry"));
  $("known").addEventListener("click", () => rate("known"));
  $("reset").addEventListener("click", () => {
    if (!window.confirm("確定要清除這台瀏覽器的所有練習進度嗎？")) return;
    state.ratings = {};
    currentId = questions[0].id;
    filter.value = "all";
    saveState();
    render();
  });

  render();
})();

