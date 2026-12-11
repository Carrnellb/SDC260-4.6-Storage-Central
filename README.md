# SDC260 4.6 Performance Assessment: Storage Central

**Willow & Pine Crafts**: a responsive storefront for an artisan who sells handmade goods. It saves shopping information three ways: `localStorage`, `sessionStorage` and a cookie. It also tracks stock and gives visual feedback when an item is added to the cart.

- **Course:** SDC260 Web Interface Design, ECPI University (Prof. Bethany Gottschall)
- **Student:** Carrnell Baskerville (carbas9620)
- **Live site:** https://carrnellb.github.io/SDC260-4.6-Storage-Central/

## What it does

- Shows six handmade products (camp mug, soy candle, macramé wall hanging, wool scarf, wave bookmark, coaster set). Each card has a photo with alt text, a name, a description, a price, the stock left and an **Add to Cart** button.
- The cart lists each item's name and price, has **−**, **+** and **Remove** controls for quantity, and shows the item count and total cost. It also has **Clear Cart** and **Checkout** buttons.
- **localStorage** (`wpCart`, `wpStock`) holds the cart and stock counts, so both survive a refresh and a closed browser.
- **sessionStorage** (`wpItemsAddedThisSession`) counts every item added in this browsing session. Removing an item does not lower the count. It survives a refresh and resets when the tab is closed.
- **Cookie** (`wpLastPurchased`, 30 days) records the last purchase (date, items, count, total). The "Your Last Purchase" panel and the welcome message display it.
- **Stock management:** adding an item lowers its stock, and removing it raises the stock again. At zero, the card turns grey, the button is disabled and reads "Out of Stock", and an "Out of Stock" tooltip follows the cursor.
- **Visual feedback:** adding an item makes the card bounce, flashes the cart green and slides up a notification message.
- **Checkout:** an alert shows the number of items and the total cost. The purchase is then saved in the cookie and the cart is cleared.
- **Responsive layout:** on wide screens the cart sits in a fixed panel on the right. On tablets and phones it moves below the products, and the **Cart** link in the header jumps to it.

## Files

| File | Purpose |
|---|---|
| `index.html` | Storefront page (renamed from the starter HTML so GitHub Pages serves it). Step 4 links the CSS and JS. |
| `PA_Storage-Central_StarterFile.js` | Product data, cart, storage (localStorage, sessionStorage, cookie), stock, visual cue and checkout (Steps 5–14). |
| `PA_Storage-Central_StarterFile.css` | The provided craft theme plus new styles: cart panel, animations, notification and responsive layout. |
| `images/` | The six product photos provided with the assignment. |

## Test it

1. Open the live site and add a few products. Watch the stock, cart count and total change.
2. Add the Live-Edge Coaster Set twice. Its card turns grey, the button is disabled and an "Out of Stock" tooltip follows the mouse.
3. Open DevTools > Console and type `localStorage`, `sessionStorage` and `document.cookie`.
4. Refresh the page. The cart and the session count are still there.
5. Click **Checkout**, then close the tab and open the site again. The cookie (Your Last Purchase) and the localStorage data are still there.
