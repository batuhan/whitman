// Two changes to one workspace at the same moment: the site makes one and
// refuses the other before it does anything. Send that one again.
export async function whenFree(send, attempts = 8) {
  for (let attempt = 1; ; attempt++) {
    try { return await send(); }
    catch (error) {
      if (attempt === attempts || !['busy', 'unique_violation'].includes(error.code)) throw error;
      await new Promise(resolve => setTimeout(resolve, (0.5 + Math.random()) * 60 * attempt));
    }
  }
}

// A host can refuse a burst of requests with 429 before the site sees them, so
// sending any of them again is safe. The page's other scripts share that limit.
export async function patientFetch(input, init) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(input, init);
    if (response.status !== 429 || attempt === 5) return response;
    const seconds = Number(response.headers.get('retry-after')) || attempt;
    await new Promise(resolve => setTimeout(resolve, Math.min(seconds, 10) * 1000 + Math.random() * 300));
  }
}
