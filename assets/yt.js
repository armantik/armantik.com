/* A YouTube video on a page: the page shows a picture kept on this site with a play button, and the player
   loads from www.youtube-nocookie.com only after the visitor presses play, so nothing is sent to YouTube before.
   Markup: <div class="yt" data-yt="VIDEO_ID" data-title="Video title"> with an <img> and a <button class="yt-play">.
   See "A YouTube video on a page" in README.md. */
(function () {
  function play(el) {
    if (el.classList.contains("is-on")) return;
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(el.getAttribute("data-yt")) + "?autoplay=1&rel=0";
    f.title = el.getAttribute("data-title") || "Video";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.setAttribute("allowfullscreen", "");
    f.referrerPolicy = "strict-origin-when-cross-origin";
    while (el.firstChild) el.removeChild(el.firstChild);
    el.appendChild(f);
    el.classList.add("is-on");
  }
  var els = document.querySelectorAll(".yt[data-yt]");
  for (var i = 0; i < els.length; i++) {
    (function (el) { el.addEventListener("click", function () { play(el); }); })(els[i]);
  }
})();
