/* Hughes Living Staging: two bedroom looks made of pieces sold at hugheslivingco.com.

   Each piece is a store product handle. The page reads the price and whether it
   is in stock from the store when it opens; `price` below (checked 2026-12-25)
   only shows if the store cannot be reached. To swap a piece, change its handle,
   ids, price and image together. `ids` is [queen, king] for a bed, else one id. */
(function () {
  'use strict';
  var STORE = 'https://hugheslivingco.com';
  var CDN = 'https://cdn.shopify.com/s/files/1/0958/1255/0972/files/';
  var NIGHTSTAND = { h: 'marvel-brown-night-stand', n: 'Marvel nightstand, brown', q: 2, ids: [53155151708476], price: [319.99], img: 'marvel-brown-night-stand__3-c.jpg', fit: 1 };
  var LOOKS = {
    listing: [
      { h: 'adalyn-pearl-bed', n: 'Adalyn bed, pearl', q: 1, ids: [68089326469436, 68089326502204], price: [423.99, 497.99], img: 'B9570-PRL-2_506fe5c6-29a0-4a0a-9840-23f930ab953a.png' },
      NIGHTSTAND,
      { h: 'asl117964-linus-table-lamp', n: 'Linus table lamp, black', q: 2, ids: [53155103080764], price: [86.99], img: 'asl117964-linus-table-lamp_1-c.jpg' },
      { h: 'ariana-ivory-velvet-rectangle-ottoman', n: 'Ariana velvet ottoman, ivory', q: 1, ids: [53155152003388], price: [312.99], img: 'ariana-ivory-velvet-rectangle-ottoman_1-c.jpg', fit: 1 },
      { h: 'rabbit-td-beige', n: 'Rabbit rug, beige, 5 x 7', q: 1, ids: [53155144237372], price: [155.99], img: 'rabbit-td-beige_1-c.jpg' },
      { h: 'ashley-1000912-gariland', n: 'Gariland throw, taupe', q: 1, ids: [53155129590076], price: [54.99], img: 'ashley-1000912-gariland__1-c.jpg' },
      { h: 'ashley-a2000547-donya', n: 'Donya vase, black', q: 1, ids: [53155132375356], price: [88.99], img: 'ashley-a2000547-donya_1-c.jpg' }
    ],
    evening: [
      { h: 'kandis-black-bed', n: 'Kandis bed, black', q: 1, ids: [68089327288636, 68089327321404], price: [279.99, 350.99], img: 'B9555-BK_BLACK_2_42038f70-eb1c-42b5-a533-70ce7f5b7d56.jpg' },
      NIGHTSTAND,
      { h: 'asl208434-wendfield', n: 'Wendfield dome lamp, copper', q: 2, ids: [53155104620860], price: [130.99], img: 'asl208434-wendfield_3_40542305-2723-416a-bac4-f4d55fc02de9-c.jpg' },
      { h: 'jester-mocha-velvet-rectangle-ottoman', n: 'Jester velvet ottoman, mocha', q: 1, ids: [53155152036156], price: [312.99], img: 'jester-mocha-velvet-rectangle-ottoman__1-c.jpg', fit: 1 },
      { h: 'rabbit-chocolate', n: 'Rabbit rug, chocolate, 5 x 7', q: 1, ids: [53155092562236], price: [155.99], img: 'rabbit-chocolate__2-c.jpg', fit: 1 },
      { h: 'ashley-1001061-chaddon', n: 'Chaddon chunky throw, black', q: 1, ids: [53155129655612], price: [65.99], img: 'ashley-1001061-chaddon__1-c.jpg' },
      { h: 'ashley-a2000704-briarcott-vase', n: 'Briarcott vase, brown', q: 1, ids: [53155114418492], price: [65.99], img: 'ashley-a2000704-briarcott-vase_1-c.jpg' }
    ]
  };
  var live = {};   // variant id -> { price, ok }
  function money(n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  function draw(key) {
    var box = document.getElementById(key);
    var king = box.querySelector('input[value=king]').checked ? 1 : 0;
    var total = 0, cart = [], out = 0;
    box.querySelector('.pieces').innerHTML = LOOKS[key].map(function (p) {
      var i = p.ids.length > 1 ? king : 0, id = p.ids[i];
      var v = live[id] || { price: p.price[i], ok: true };
      if (v.ok) { total += Math.round(v.price * 100) * p.q; cart.push(id + ':' + p.q); } else out++;
      return '<li' + (p.fit ? ' class="fit"' : '') + '><a href="' + STORE + '/products/' + p.h + '?variant=' + id + '">' +
        '<img src="' + CDN + p.img + '?width=600" alt="" loading="lazy" width="600" height="600">' +
        '<span class="pieces__n">' + p.n + (p.ids.length > 1 ? ', ' + (king ? 'king' : 'queen') : '') + '</span>' +
        '<span class="pieces__p">' + (v.ok ? (p.q > 1 ? p.q + ' at ' : '') + money(v.price) : 'Sold out') + '</span></a></li>';
    }).join('');
    box.querySelector('[data-sum]').textContent = money(total / 100);
    box.querySelector('[data-out]').textContent = out ? 'Sold-out pieces are left out of the total and the cart.' : '';
    var buy = box.querySelector('[data-buy]');
    buy.hidden = !cart.length;
    buy.href = STORE + '/cart/' + cart.join(',') + '?storefront=true';
  }

  Object.keys(LOOKS).forEach(function (key) {
    draw(key);
    document.getElementById(key).addEventListener('change', function () { draw(key); });
    LOOKS[key].forEach(function (p) {
      fetch(STORE + '/products/' + p.h + '.js').then(function (r) {
        // gone from the store: stop offering it
        if (r.status === 404) { p.ids.forEach(function (id) { live[id] = { price: 0, ok: false }; }); return null; }
        return r.ok ? r.json() : null;
      }).then(function (d) {
        if (d) p.ids.forEach(function (id) {
          var v = d.variants.filter(function (x) { return x.id === id; })[0];
          live[id] = v ? { price: v.price / 100, ok: v.available } : { price: 0, ok: false };
        });
        draw(key);
      }).catch(function () { /* store unreachable: the saved prices stay */ });
    });
  });
})();
