try {
  var s = localStorage.getItem("ai-scam-shield-theme");
  if (s === "light" || s === "dark") {
    var m = document.querySelector('meta[name="color-scheme"]');
    if (m) m.setAttribute("content", s);
  }
} catch (e) {
  void e;
}
