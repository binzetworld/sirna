/* =========================================================
   SIRNA. â€” Product Catalog & Clean Default Data
   All flat-lay product cards use transparent PNGs from Image/
   All products default to qty 1; user/cart/address/orders start empty
   ========================================================= */

window.SIRNA_DATA = {
  products: [
    {
      id: 'tee-white',
      name: 'tee white',
      price: 78000,
      category: 'top',
      sizes: ['S', 'M', 'L', 'XL'],
      thumbnail: 'images/tee-white-flat.png',
      hoverImage: 'images/tee-white-model-2.jpg',
      images: [
        { src: 'images/tee-white-flat.png', isCutout: true, alt: 'tee white flat view' },
        { src: 'images/tee-white-model-1.jpg', isCutout: false, alt: 'tee white collar detail' },
        { src: 'images/tee-white-model-2.jpg', isCutout: false, alt: 'tee white worn by model' }
      ],
      description:
        'a clean short-sleeve tee in crisp white, cut with a relaxed boxy shape and softly dropped shoulders. finished with twin metal eyelets at the neckline, a ribbed crew collar, and a straight hem for an effortless everyday silhouette.',
      details: [
        '100% soft cotton',
        'twin metal eyelet detail',
        'slim fit'
      ],
      care: [
        'wash separately before use',
        'do not bleach'
      ],
      credit: 'reude',
      defaultQty: 1
    },
    {
      id: 'longsleeve-white',
      name: 'longsleeve white',
      price: 108000,
      category: 'top',
      sizes: ['S', 'M', 'L', 'XL'],
      thumbnail: 'images/longsleeve-white-flat.png',
      hoverImage: 'images/longsleeve-white-model-1.jpeg',
      images: [
        { src: 'images/longsleeve-white-flat.png', isCutout: true, alt: 'longsleeve white flat view' },
        { src: 'images/longsleeve-white-model-1.jpeg', isCutout: false, alt: 'longsleeve white front model' },
        { src: 'images/longsleeve-white-model-2.jpeg', isCutout: false, alt: 'longsleeve white side model' }
      ],
      description:
        'a raw-edged long-sleeve top in white, cut with clean raglan sleeves and exposed seam detailing along the shoulders. finished with a v-shaped neck insert, a small embroidered emblem at the chest, and an unfinished hem for an effortless everyday silhouette.',
      details: [
        'soft, heavyweight cotton fabric',
        'raw edge hem and cuffs',
        'v-neck gusset with emblem detail',
        'relaxed fit'
      ],
      care: [
        'wash separately before use',
        'do not bleach'
      ],
      credit: 'reude',
      defaultQty: 1
    },
    {
      id: 'nirwana-pleated-pants',
      name: 'nirwana pleated pants',
      price: 328000,
      category: 'bottom',
      sizes: ['30', '32', '34', '36'],
      thumbnail: 'images/nirwana-pleated-pants-flat.png',
      hoverImage: 'images/nirwana-pleated-pants-model-1.jpg',
      images: [
        { src: 'images/nirwana-pleated-pants-flat.png', isCutout: true, alt: 'nirwana pleated pants flat view' },
        { src: 'images/nirwana-pleated-pants-model-1.jpg', isCutout: false, alt: 'nirwana pleated pants front model' },
        { src: 'images/nirwana-pleated-pants-model-2.jpg', isCutout: false, alt: 'nirwana pleated pants side model' }
      ],
      description:
        'a tailored wide-leg pant in solid black, cut from a refined semi-wool fabric with sharp front pleats that run the full length of the leg. designed with a high waist, a concealed front fastening finished with a small metal emblem, and a straight, cropped hem for an effortless everyday silhouette.',
      details: [
        'semi-wool fabric',
        'front pleat detailing',
        'highrise waist',
        'wide-leg fit'
      ],
      care: [
        'wash separately before use',
        'do not bleach'
      ],
      credit: 'reude',
      defaultQty: 1
    },
    {
      id: 'fana-shirt',
      name: 'fana shirt',
      price: 238000,
      category: 'top',
      sizes: ['S', 'M', 'L', 'XL'],
      thumbnail: 'images/fana-shirt-flat.png',
      hoverImage: 'images/fana-shirt-model-1.jpg',
      images: [
        { src: 'images/fana-shirt-flat.png', isCutout: true, alt: 'fana shirt flat view' },
        { src: 'images/fana-shirt-model-1.jpg', isCutout: false, alt: 'fana shirt front model' },
        { src: 'images/fana-shirt-model-2.jpg', isCutout: false, alt: 'fana shirt full lookbook' }
      ],
      description:
        'a structured long-sleeve overshirt in washed charcoal, finished with subtle distressed strokes across the fabric. designed with a clean concealed placket, a single slanted chest pocket, and a straight hem for an effortless everyday silhouette.',
      details: [
        'soft, breathable denim fabric',
        'faded wash detailing',
        'slanted pocket',
        'relaxed fit'
      ],
      care: [
        'wash separately before use',
        'do not bleach'
      ],
      credit: 'roomforair',
      defaultQty: 1
    },
    {
      id: 'tee-black',
      name: 'tee black',
      price: 78000,
      category: 'top',
      sizes: ['S', 'M', 'L', 'XL'],
      thumbnail: 'images/tee-black-flat.png',
      hoverImage: 'images/tee-black-model-1.jpg',
      images: [
        { src: 'images/tee-black-flat.png', isCutout: true, alt: 'tee black flat view' },
        { src: 'images/tee-black-model-1.jpg', isCutout: false, alt: 'tee black front model' },
        { src: 'images/tee-black-model-2.jpg', isCutout: false, alt: 'tee black full lookbook' }
      ],
      description:
        'a clean short-sleeve tee in charcoal, cut with a slim, body-skimming fit and softly defined shoulders. finished with twin metal eyelets at the neckline, a ribbed crew collar, and a straight hem for an effortless everyday silhouette.',
      details: [
        '100% soft cotton',
        'twin metal eyelet detail',
        'slim fit'
      ],
      care: [
        'wash separately before use',
        'do not bleach'
      ],
      credit: 'reude',
      defaultQty: 1
    },
    {
      id: 'longsleeve-black',
      name: 'longsleeve black',
      price: 108000,
      category: 'top',
      sizes: ['S', 'M', 'L', 'XL'],
      thumbnail: 'images/longsleeve-black-flat.png',
      hoverImage: 'images/longsleeve-black-model-1.jpg',
      images: [
        { src: 'images/longsleeve-black-flat.png', isCutout: true, alt: 'longsleeve black flat view' },
        { src: 'images/longsleeve-black-model-1.jpg', isCutout: false, alt: 'longsleeve black front model' },
        { src: 'images/longsleeve-black-model-2.jpg', isCutout: false, alt: 'longsleeve black side model' }
      ],
      description:
        'a raw-edged long-sleeve top in charcoal, cut with clean raglan sleeves and exposed seam detailing along the shoulders. finished with a v-shaped neck insert, a small embroidered emblem at the chest, and an unfinished hem for an effortless everyday silhouette.',
      details: [
        'soft, heavyweight cotton fabric',
        'raw edge hem and cuffs',
        'v-neck gusset with emblem detail',
        'relaxed fit'
      ],
      care: [
        'wash separately before use',
        'do not bleach'
      ],
      credit: 'reude',
      defaultQty: 1
    },
    {
      id: 'senja-wide-jeans',
      name: 'senja wide jeans',
      price: 298000,
      category: 'bottom',
      sizes: ['30', '32', '34', '36'],
      thumbnail: 'images/senja-wide-jeans-flat.png',
      hoverImage: 'images/senja-wide-jeans-model-1.jpg',
      images: [
        { src: 'images/senja-wide-jeans-flat.png', isCutout: true, alt: 'senja wide jeans flat view' },
        { src: 'images/senja-wide-jeans-model-1.jpg', isCutout: false, alt: 'senja wide jeans front model' },
        { src: 'images/senja-wide-jeans-model-2.jpg', isCutout: false, alt: 'senja wide jeans back model' }
      ],
      description:
        'a relaxed wide-leg jean in a light faded blue wash, finished with soft whiskering and natural fading across the thigh and knee. designed with a classic five-pocket build, a custom leather label, a metal tack button, and a straight, full-length hem for an effortless everyday silhouette.',
      details: [
        '100% cotton 12,5 oz',
        'custom leather label',
        'mid waist',
        'wide-leg fit'
      ],
      care: [
        'wash separately before use',
        'do not bleach'
      ],
      credit: 'amigos de nimes',
      defaultQty: 1
    },
    {
      id: 'relik-shirt',
      name: 'relik shirt',
      price: 268000,
      category: 'top',
      sizes: ['S', 'M', 'L', 'XL'],
      thumbnail: 'images/relik-shirt-flat.png',
      hoverImage: 'images/relik-shirt-model-1.jpg',
      images: [
        { src: 'images/relik-shirt-flat.png', isCutout: true, alt: 'relik shirt flat view' },
        { src: 'images/relik-shirt-model-1.jpg', isCutout: false, alt: 'relik shirt front model' },
        { src: 'images/relik-shirt-model-2.jpg', isCutout: false, alt: 'relik shirt full lookbook' }
      ],
      description:
        'a minimal longsleeve overshirt in deep black, cut with clean structural lines and a softly tailored collar. designed with an asymmetrical front closure, subtle seam detailing along the body, and a gently curved hem for a sharp yet effortless everyday silhouette.',
      details: [
        '100% cotton',
        'asymmetrical closure',
        'relaxed fit'
      ],
      care: [
        'wash separately before use',
        'do not bleach'
      ],
      credit: 'roomforair',
      defaultQty: 1
    }
  ],

  sizeCharts: {
    top: {
      columns: ['size', 'chest (cm)', 'length (cm)', 'shoulder (cm)', 'sleeve (cm)'],
      rows: [
        ['S', '54', '68', '47', '60'],
        ['M', '57', '70', '49', '61.5'],
        ['L', '60', '72', '51', '63'],
        ['XL', '63', '74', '53', '64.5']
      ]
    },
    bottom: {
      columns: ['size', 'waist (cm)', 'hips (cm)', 'thigh (cm)', 'length (cm)'],
      rows: [
        ['30', '76', '100', '33', '101'],
        ['32', '81', '105', '34.5', '103'],
        ['34', '86', '110', '36', '105'],
        ['36', '91', '115', '37.5', '107']
      ]
    }
  },

  shippingMethods: [
    { id: 'jnt', label: 'J&T - EZ', eta: '3 to 4 business days', price: 54000 },
    { id: 'sicepat', label: 'SiCepat - Regular', eta: '4 to 5 business days', price: 42000 },
    { id: 'jne', label: 'JNE - Regular', eta: '3 to 4 business days', price: 78000 }
  ],

  defaultUser: {
    isLoggedIn: false,
    firstName: '',
    lastName: '',
    email: '',
    passwordMasked: ''
  },

  defaultAddresses: [],
  defaultOrders: [],
  defaultSearchTags: ['fana shirt', 'tee white', 'relik shirt']
};
