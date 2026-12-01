/* Legacy route retained for bookmarks; subscriptions now live on every product. */
(function () { if (location.pathname.split('/').pop() === 'subscriptions.html') location.replace('shop.html'); }());
