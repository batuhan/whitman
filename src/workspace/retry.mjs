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
