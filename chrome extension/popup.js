const btn = document.querySelector('.changeColorBtn');
const colorGrid = document.querySelector('.colorGrid');
const colorValue = document.querySelector('.colorValue');

btn.addEventListener('click', async () => {
  try {
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // 👇 Run EyeDropper directly inside the page (user gesture preserved)
    chrome.scripting.executeScript(
      {
        target: { tabId: tab.id },
        func: async () => {
          try {
            const eyeDropper = new EyeDropper();
            const result = await eyeDropper.open();
            return result.sRGBHex; // return only hex value
          } catch (err) {
            console.error('EyeDropper error:', err);
            return null;
          }
        },
      },
      async (injectionResults) => {
        if (chrome.runtime.lastError) {
          console.error('Runtime error:', chrome.runtime.lastError.message);
          return;
        }

        const color = injectionResults?.[0]?.result;
        if (color) {
          colorGrid.style.backgroundColor = color;
          colorValue.textContent = color;

          try {
            await navigator.clipboard.writeText(color);
            console.log('Color copied:', color);
          } catch (err) {
            console.error('Clipboard write failed:', err);
          }
        }
      }
    );
  } catch (err) {
    console.error('Unexpected error:', err);
  }
});
