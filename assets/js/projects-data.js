/* Soniq HiFi · Our Work projects
   ------------------------------------------------------------------
   One entry per project. The FIRST image is the cover shown on the page.
   type:   'theatre'  = Home theatre
           'stereo'   = Stereo room
           'automation' = Home automation
   images: a photo is ['file-name', aspect]  ->  assets/img/work/<file-name>.webp (large)
                                      assets/img/work/<file-name>-sm.webp (small)
           aspect = width / height (optional; 1.333 is used if left out)
   A video is { video: 'assets/video/file.mp4', poster: 'poster-file-name', ar: width / height }
   To add a project: copy one block, change the id/title/type, and list
   its image files (put them in assets/img/work/).                    */
window.SONIQ_PROJECTS = [
  { id: 'grey-velvet-star-theatre', type: 'theatre', title: 'Grey velvet star-ceiling theatre', note: 'Grooved velvet walls, fibre-optic stars, riser seating',
    images: [['work-07', 1.333], ['work-03', 1.333], ['work-02', 1.333], ['work-04', 1.333], ['work-05', 1.333], ['work-06', 1.333], ['work-08', 1.333], ['work-65', 1.332], ['work-69', 1.332]] },
  { id: 'treated-listening-room', type: 'stereo', title: 'Treated listening room', note: 'Wood diffusers, slatted absorbers, walnut equipment console',
    images: [['stereo-14', 1.333], ['stereo-11', 1.333], ['stereo-13', 1.333], ['stereo-15', 1.333], ['stereo-16', 1.333], ['stereo-17', 1.333], ['stereo-10', 1.333], ['stereo-19', 1.333], ['stereo-12', 1.333], ['stereo-20', 1.333], ['stereo-07', 1.333], ['stereo-18', 1.333], ['stereo-08', 1.333], { video: 'assets/video/stereo-listening-room.mp4', poster: 'stereo-video', ar: 0.562 }] },
  { id: 'concrete-red-recliner-theatre', type: 'theatre', title: 'Concrete & red recliner theatre', note: 'Textured walls, light-line accents, lit riser',
    images: [['work-47', 1.332], ['work-01', 1.332], ['work-35', 2.234], ['work-38', 1.778]] },
  { id: 'cream-recliner-theatre', type: 'theatre', title: 'Cream recliner theatre', note: 'Black screen wall, LED edge lighting, lit riser',
    images: [['ht-cream-01', 2.228], ['ht-cream-02', 2.228], ['ht-cream-03', 2.228], ['ht-cream-04', 2.228], ['ht-cream-05', 2.228], ['ht-cream-06', 2.228], ['ht-cream-07', 1.333], ['ht-cream-08', 0.75], { video: 'assets/video/ht-cream-walk.mp4', poster: 'ht-cream-walk', ar: 0.562 }, { video: 'assets/video/ht-cream-film-1.mp4', poster: 'ht-cream-film-1', ar: 0.562 }, { video: 'assets/video/ht-cream-film-2.mp4', poster: 'ht-cream-film-2', ar: 0.562 }] },
  { id: 'teal-maroon-recliner-theatre', type: 'theatre', title: 'Teal theatre with maroon recliners', note: 'Velvet panels, LED light lines, two seating rows',
    images: [['work-51', 2.234], ['work-12', 2.234], ['work-20', 2.234], ['work-25', 2.234], ['work-61', 2.234], ['work-62', 2.234], ['work-66', 1.330], ['work-68', 2.234]] },
  { id: 'grey-star-recliner-theatre', type: 'theatre', title: 'Grey star-ceiling recliner room', note: 'Velvet walls with gold inlays, fibre-optic stars, grey recliners',
    images: [['ht-grey-star-02', 1.333], ['ht-grey-star-01', 1.333], ['ht-grey-star-03', 1.333], ['ht-grey-star-04', 1.333], ['ht-grey-star-05', 1.333], ['ht-grey-star-06', 1.333], ['ht-grey-star-07', 1.333], ['ht-grey-star-08', 1.333], ['ht-grey-star-09', 1.333], ['ht-grey-star-10', 1.333], ['ht-grey-star-11', 1.333], ['ht-grey-star-12', 1.333], { video: 'assets/video/ht-grey-star-walk.mp4', poster: 'ht-grey-star-walk', ar: 0.562 }] },
  { id: 'mcintosh-reference-system', type: 'stereo', title: 'McIntosh reference system', note: 'McIntosh separates with floor-standing towers',
    images: [['stereo-01', 1.5]] },
  { id: 'teal-wood-frame-theatre', type: 'theatre', title: 'Teal theatre with framed screen', note: 'Wood-framed LCR wall, tan recliners',
    images: [['work-53', 2.234], ['work-09', 2.234], ['work-11', 2.234], ['work-16', 2.234], ['work-59', 2.234], ['work-67', 1.330], ['work-54', 1.333]] },
  { id: 'white-wood-media-room', type: 'theatre', title: 'White & wood media room', note: 'Framed white panels, oak floor, ceiling projector',
    images: [['work-13', 1.333], ['work-10', 1.333]] },
  { id: 'two-row-velvet-theatre', type: 'theatre', title: 'Two-row velvet theatre', note: 'Dark velvet walls, teal and cream recliners, display shelving',
    images: [['ht-teal-velvet-01', 2.439], ['ht-teal-velvet-02', 2.439], ['ht-teal-velvet-03', 2.439], ['ht-teal-velvet-04', 2.439], ['ht-teal-velvet-05', 2.439], ['ht-teal-velvet-06', 2.439], ['ht-teal-velvet-07', 2.439]] },
  { id: 'red-grey-acoustic-theatre', type: 'theatre', title: 'Red & grey acoustic theatre', note: 'Checker acoustic panels, gold cove light, raised rear stage',
    images: [['work-28', 1.332], ['work-17', 1.332], ['work-18', 1.332], ['work-19', 1.332], ['work-34', 1.332], ['work-36', 1.332], ['work-46', 1.336], ['work-49', 1.332], ['work-63', 1.332]] },
  { id: 'tower-speaker-stereo-room', type: 'stereo', title: 'Tower-speaker stereo room', note: 'Large floor-standers, separates racks, acoustic foam wall',
    images: [['stereo-02', 1.333], ['stereo-06', 1.333], ['stereo-03', 1.333], ['stereo-04', 1.333]] },
  { id: 'living-room-theatre', type: 'theatre', title: 'Living room theatre', note: 'Built-in TV wall with surround speakers',
    images: [['work-14', 1.332]] },
  { id: 'living-room-surround', type: 'theatre', title: 'Living room surround system', note: 'Tower speakers and centre around a TV wall',
    images: [['work-26', 1.336]] },
  { id: 'blue-framed-velvet-theatre', type: 'theatre', title: 'Blue-framed velvet theatre', note: 'Backlit wall frames, red sofas, tower speakers',
    images: [['work-56', 2.234], ['work-15', 2.234], ['work-42', 2.234], ['work-58', 2.234]] },
  { id: 'concrete-gallery-theatre', type: 'theatre', title: 'Concrete gallery theatre', note: 'Backlit poster frame, light-line ceiling, red recliners',
    images: [['work-21', 1.332], ['work-55', 1.332], ['work-29', 2.222]] },
  { id: 'blue-lit-concrete-theatre', type: 'theatre', title: 'Blue-lit concrete theatre', note: 'Cove-lit ceiling and red recliners',
    images: [['work-22', 1.332]] },
  { id: 'neon-concrete-theatre', type: 'theatre', title: 'Neon-lit concrete theatre', note: 'Concrete-finish walls and blue cove ceiling',
    images: [['work-52', 1.332]] },
  { id: 'living-room-stereo', type: 'stereo', title: 'Living room stereo', note: 'Stand-mount speakers within a classic wood library wall',
    images: [['stereo-09', 2.228], ['stereo-05', 2.228]] },
  { id: 'blue-seat-private-theatre', type: 'theatre', title: 'Blue-seat private theatre', note: 'Video walkthrough: tiered seating, cove lighting, large screen',
    images: [{ video: 'assets/video/theatre-blue-seats.mp4', poster: 'theatre-blue-video', ar: 0.562 }] },
  { id: 'gold-v-line-theatre', type: 'theatre', title: 'Gold V-line theatre', note: 'LED geometry, starlit ceiling',
    images: [['work-48', 1.332], ['work-24', 1.332], ['work-70', 1.332]] },
  { id: 'light-line-star-theatre', type: 'theatre', title: 'Light-line star theatre', note: 'Vertical light strips and fibre-optic stars',
    images: [['work-41', 1.332], ['work-31', 1.332], ['work-37', 1.332]] },
  { id: 'checker-ceiling-room', type: 'theatre', title: 'Checkerboard-ceiling room', note: 'Acoustic ceiling tiles, motorised screen',
    images: [['work-43', 1.332], ['work-32', 1.332], ['work-64', 1.332], ['work-71', 1.332]] },
  { id: 'walnut-console-theatre', type: 'theatre', title: 'Walnut-console theatre', note: 'Large screen, towers and walnut AV console',
    images: [['work-27', 1.336], ['work-23', 1.336]] },
  { id: 'blue-cove-cinema', type: 'theatre', title: 'Blue cove cinema', note: 'Framed screen, cove ceiling, floor-standing speakers',
    images: [['work-30', 1.336]] },
  { id: 'dark-screen-room', type: 'theatre', title: 'Dark screen room', note: 'Black acoustic treatment around the screen',
    images: [['work-33', 1.332]] },
  { id: 'striped-panel-theatre', type: 'theatre', title: 'Striped-panel theatre', note: 'Cream and black wall panels',
    images: [['work-39', 2.215], ['work-57', 2.216]] },
  { id: 'gold-trim-lounge-cinema', type: 'theatre', title: 'Gold-trim lounge cinema', note: 'Leather recliners, patterned carpet',
    images: [['work-44', 1.333]] },
  { id: 'patterned-lounge-cinema', type: 'theatre', title: 'Patterned lounge cinema', note: 'White lounge seating, patterned wall panels',
    images: [['work-50', 1.333]] },
  { id: 'stage-lit-theatre', type: 'theatre', title: 'Stage-lit theatre', note: 'Wood stage and cove lighting',
    images: [['work-45', 1.332]] },
  { id: 'acoustic-studio', type: 'theatre', title: 'Acoustic studio', note: 'Treated recording and control room',
    images: [['work-40', 1.778]] },
  { id: 'private-multiplex', type: 'theatre', title: 'Multi-row private theatre', note: 'Red recliners, step lighting',
    images: [['work-60', 1.332]] }
];
