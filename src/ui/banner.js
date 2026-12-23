// Banner across the top of the screen announcing what the night brings:
// the Blood Moon, an elite, a chest's reward. One at a time; a new one
// replaces the current one.

/**
 * @param {HTMLElement} root
 */
export function createBanner(root) {
  const element = root.querySelector('#banner');
  const title = element.querySelector('.title');
  const subtitle = element.querySelector('.subtitle');
  let timer = null;

  return {
    /**
     * @param {{title: string, subtitle?: string}} message
     * @param {string} tone     'blood', 'elite' or 'gold' (colours, in index.html)
     * @param {number} seconds  time on screen
     */
    show(message, tone, seconds) {
      title.textContent = message.title;
      subtitle.textContent = message.subtitle ?? '';
      subtitle.hidden = !message.subtitle;
      element.dataset.tone = tone;
      element.classList.remove('visible');
      void element.offsetWidth; // restart the transition
      element.classList.add('visible');
      clearTimeout(timer);
      timer = setTimeout(() => element.classList.remove('visible'), seconds * 1000);
    },

    hide() {
      clearTimeout(timer);
      element.classList.remove('visible');
    },
  };
}
