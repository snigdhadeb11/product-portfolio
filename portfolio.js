// Preserve links from the first release.
if (location.hash === '#case') location.replace('recall.html')

const control = document.querySelector('[data-switch]')
if (control) {
  const replies = document.querySelectorAll('figure p')
  control.addEventListener('click', () => {
    const recent = control.getAttribute('aria-pressed') !== 'true'
    control.setAttribute('aria-pressed',String(recent))
    replies[1].classList.toggle('match',!recent)
    replies[2].classList.toggle('match',recent)
    control.textContent = recent ? 'Show best match' : 'Show newest match'
    document.querySelector('figcaption').textContent = recent
      ? 'Newest first · Room 9 wins because the last reply includes “room”.'
      : 'Best match · Room 8 wins on keyword overlap and recency.'
  })
}
