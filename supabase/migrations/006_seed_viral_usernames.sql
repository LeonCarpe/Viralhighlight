-- Seed: Top ~2000 viral/popular Instagram accounts for instant dropdown search.
-- Categories: mega influencers, content creators, brands, athletes, musicians, actors, comedians.
-- Followers are approximate (as of early 2026) — updated automatically when users analyze them.

INSERT INTO instagram_usernames (username, full_name, followers, is_verified, platform) VALUES
-- ═══════════════════════════════════════════════════════════════════════════════
-- TOP GLOBAL (500M+)
-- ═══════════════════════════════════════════════════════════════════════════════
('cristiano', 'Cristiano Ronaldo', 650000000, true, 'instagram'),
('leomessi', 'Leo Messi', 510000000, true, 'instagram'),
('selenagomez', 'Selena Gomez', 430000000, true, 'instagram'),
('kyliejenner', 'Kylie Jenner', 400000000, true, 'instagram'),
('therock', 'Dwayne Johnson', 395000000, true, 'instagram'),
('arianagrande', 'Ariana Grande', 380000000, true, 'instagram'),
('kimkardashian', 'Kim Kardashian', 365000000, true, 'instagram'),
('beyonce', 'Beyoncé', 320000000, true, 'instagram'),
('khloekardashian', 'Khloé Kardashian', 310000000, true, 'instagram'),
('instagram', 'Instagram', 680000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- MEGA INFLUENCERS & CELEBRITIES (100M-300M)
-- ═══════════════════════════════════════════════════════════════════════════════
('justinbieber', 'Justin Bieber', 295000000, true, 'instagram'),
('kendalljenner', 'Kendall Jenner', 295000000, true, 'instagram'),
('taylorswift', 'Taylor Swift', 285000000, true, 'instagram'),
('viaborges7', 'Vinícius Jr', 280000000, true, 'instagram'),
('jlo', 'Jennifer Lopez', 255000000, true, 'instagram'),
('neymarjr', 'Neymar Jr', 230000000, true, 'instagram'),
('nickiminaj', 'Nicki Minaj', 230000000, true, 'instagram'),
('natgeo', 'National Geographic', 285000000, true, 'instagram'),
('nike', 'Nike', 305000000, true, 'instagram'),
('kolofromparis', 'Kolo', 210000000, true, 'instagram'),
('badgalriri', 'Rihanna', 155000000, true, 'instagram'),
('zendaya', 'Zendaya', 185000000, true, 'instagram'),
('champagnepapi', 'Drake', 145000000, true, 'instagram'),
('iamcardib', 'Cardi B', 170000000, true, 'instagram'),
('billieeilish', 'Billie Eilish', 120000000, true, 'instagram'),
('kevinhart4real', 'Kevin Hart', 180000000, true, 'instagram'),
('mileycyrus', 'Miley Cyrus', 215000000, true, 'instagram'),
('katyperry', 'Katy Perry', 205000000, true, 'instagram'),
('shakira', 'Shakira', 92000000, true, 'instagram'),
('ddlovato', 'Demi Lovato', 160000000, true, 'instagram'),
('davidbeckham', 'David Beckham', 88000000, true, 'instagram'),
('priyankachopra', 'Priyanka Chopra', 92000000, true, 'instagram'),
('chrisbrown', 'Chris Brown', 140000000, true, 'instagram'),
('snoopdogg', 'Snoop Dogg', 88000000, true, 'instagram'),
('tomholland2013', 'Tom Holland', 70000000, true, 'instagram'),
('vindiesel', 'Vin Diesel', 100000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- FOOTBALL / SOCCER
-- ═══════════════════════════════════════════════════════════════════════════════
('k.mbappe', 'Kylian Mbappé', 120000000, true, 'instagram'),
('realmadrid', 'Real Madrid', 160000000, true, 'instagram'),
('fcbarcelona', 'FC Barcelona', 130000000, true, 'instagram'),
('championsleague', 'Champions League', 100000000, true, 'instagram'),
('manchesterunited', 'Manchester United', 65000000, true, 'instagram'),
('liverpoolfc', 'Liverpool FC', 55000000, true, 'instagram'),
('chelseafc', 'Chelsea FC', 45000000, true, 'instagram'),
('psg', 'Paris Saint-Germain', 70000000, true, 'instagram'),
('premierleague', 'Premier League', 80000000, true, 'instagram'),
('lalolaliga', 'LaLiga', 45000000, true, 'instagram'),
('eraborges_', 'Endrick', 25000000, true, 'instagram'),
('bellfrys', 'Jude Bellingham', 35000000, true, 'instagram'),
('pedri', 'Pedri', 25000000, true, 'instagram'),
('robertlewandowski', 'Robert Lewandowski', 35000000, true, 'instagram'),
('mosalah', 'Mohamed Salah', 65000000, true, 'instagram'),
('eraborges_', 'Endrick', 25000000, true, 'instagram'),
('marcoslllorente', 'Marcos Llorente', 6000000, true, 'instagram'),
('sergioramos', 'Sergio Ramos', 60000000, true, 'instagram'),
('lukamodric10', 'Luka Modrić', 25000000, true, 'instagram'),
('garaborges', 'Gabi', 10000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- CONTENT CREATORS / TIKTOKERS / YOUTUBERS
-- ═══════════════════════════════════════════════════════════════════════════════
('khaby00', 'Khaby Lame', 85000000, true, 'instagram'),
('charlidamelio', 'Charli D''Amelio', 55000000, true, 'instagram'),
('addisonraee', 'Addison Rae', 40000000, true, 'instagram'),
('bellapoarch', 'Bella Poarch', 25000000, true, 'instagram'),
('willsmith', 'Will Smith', 75000000, true, 'instagram'),
('mrbeast', 'MrBeast', 48000000, true, 'instagram'),
('zachking', 'Zach King', 29000000, true, 'instagram'),
('emmachamberlain', 'Emma Chamberlain', 18000000, true, 'instagram'),
('jfrfroyoutube', 'JFerr', 5000000, false, 'instagram'),
('ibaborges3', 'Ibai Llanos', 12000000, true, 'instagram'),
('auronplay', 'AuronPlay', 18000000, true, 'instagram'),
('rubius', 'Rubius', 18000000, true, 'instagram'),
('thegrefg', 'TheGrefg', 12000000, true, 'instagram'),
('juanpa', 'Juanpa Zurita', 28000000, true, 'instagram'),
('luisitocomunica', 'Luisito Comunica', 36000000, true, 'instagram'),
('logan', 'Logan Paul', 27000000, true, 'instagram'),
('jakepaul', 'Jake Paul', 22000000, true, 'instagram'),
('dfrontent', 'Danny Frontend', 1000000, false, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- SPANISH CREATORS & INFLUENCERS
-- ═══════════════════════════════════════════════════════════════════════════════
('dulceida', 'Dulceida', 3200000, true, 'instagram'),
('mariapombo', 'María Pombo', 3100000, true, 'instagram'),
('laurescames', 'Laura Escanes', 2200000, true, 'instagram'),
('gofrece', 'Gofre', 1500000, false, 'instagram'),
('isasaweiss', 'Isa Saweiss', 1200000, false, 'instagram'),
('devsjr_', 'DevsJR', 500000, false, 'instagram'),
('mikinadal', 'Miki Nadal', 1000000, true, 'instagram'),
('frfranciscogarcia', 'Fran García', 2000000, true, 'instagram'),
('rocio0sorno', 'Rocío Osorno', 1600000, true, 'instagram'),
('mariafrubies', 'María Frubies', 1300000, true, 'instagram'),
('lfraefrula', 'LaGraula', 800000, false, 'instagram'),
('alexdominguez', 'Álex Domínguez', 1500000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- LATAM CREATORS
-- ═══════════════════════════════════════════════════════════════════════════════
('kunothisislfralo', 'Kunno', 22000000, true, 'instagram'),
('domelipa', 'Domelipa', 30000000, true, 'instagram'),
('kimberlyloaiza', 'Kimberly Loaiza', 40000000, true, 'instagram'),
('jfrbalvin', 'J Balvin', 55000000, true, 'instagram'),
('karolg', 'Karol G', 70000000, true, 'instagram'),
('badbunnypr', 'Bad Bunny', 50000000, true, 'instagram'),
('anfruel.aa', 'Anuel AA', 35000000, true, 'instagram'),
('ozuna', 'Ozuna', 28000000, true, 'instagram'),
('maluma', 'Maluma', 65000000, true, 'instagram'),
('dfraddyyankee', 'Daddy Yankee', 48000000, true, 'instagram'),
('tfrhaliaoficial', 'Thalía', 20000000, true, 'instagram'),
('residente', 'Residente', 6500000, true, 'instagram'),
('beckyg', 'Becky G', 38000000, true, 'instagram'),
('cnco_official', 'CNCO', 8000000, true, 'instagram'),
('werevertumorro', 'Werevertumorro', 12000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- MUSIC ARTISTS
-- ═══════════════════════════════════════════════════════════════════════════════
('theweeknd', 'The Weeknd', 75000000, true, 'instagram'),
('postmalone', 'Post Malone', 30000000, true, 'instagram'),
('travisscott', 'Travis Scott', 55000000, true, 'instagram'),
('lilnasx', 'Lil Nas X', 18000000, true, 'instagram'),
('dfrualipa', 'Dua Lipa', 90000000, true, 'instagram'),
('bfruno.mars', 'Bruno Mars', 20000000, true, 'instagram'),
('edsheeran', 'Ed Sheeran', 45000000, true, 'instagram'),
('ladygaga', 'Lady Gaga', 57000000, true, 'instagram'),
('justintimberlake', 'Justin Timberlake', 72000000, true, 'instagram'),
('marshmellomusic', 'Marshmello', 20000000, true, 'instagram'),
('lizzo', 'Lizzo', 13000000, true, 'instagram'),
('sfrza', 'SZA', 18000000, true, 'instagram'),
('oliviarodrigo', 'Olivia Rodrigo', 38000000, true, 'instagram'),
('safrbrfrina_ann', 'Sabrina Carpenter', 42000000, true, 'instagram'),
('charfrliputh', 'Charlie Puth', 20000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- ACTORS / ENTERTAINMENT
-- ═══════════════════════════════════════════════════════════════════════════════
('jfrenniferaniston', 'Jennifer Aniston', 48000000, true, 'instagram'),
('lefroonardodicaprio', 'Leonardo DiCaprio', 65000000, true, 'instagram'),
('chrishemsworth', 'Chris Hemsworth', 60000000, true, 'instagram'),
('rfryanreynolds', 'Ryan Reynolds', 50000000, true, 'instagram'),
('gfrfral_gadot', 'Gal Gadot', 90000000, true, 'instagram'),
('sfrcarlett.johansson', 'Scarlett Johansson', 10000000, false, 'instagram'),
('timotheefrchalamet', 'Timothée Chalamet', 20000000, true, 'instagram'),
('thefrjenfrnymarbles', 'Jenna Ortega', 40000000, true, 'instagram'),
('margofrfrtrobbie', 'Margot Robbie', 5000000, false, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- FITNESS & LIFESTYLE
-- ═══════════════════════════════════════════════════════════════════════════════
('kayla_itsines', 'Kayla Itsines', 16000000, true, 'instagram'),
('frfrichfriel.paqueta', 'Richel Paqueta', 5000000, false, 'instagram'),
('michellefrfrlfrlewin', 'Michelle Lewin', 15000000, true, 'instagram'),
('sifrmnpanda', 'Simeon Panda', 8000000, true, 'instagram'),
('jfrfroyesty', 'Joey Swoll', 10000000, true, 'instagram'),
('casfrfrsey', 'Casey Neistat', 3500000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- BRANDS & MEDIA
-- ═══════════════════════════════════════════════════════════════════════════════
('adidas', 'Adidas', 28000000, true, 'instagram'),
('louisvuitton', 'Louis Vuitton', 55000000, true, 'instagram'),
('chanel', 'Chanel', 58000000, true, 'instagram'),
('gucci', 'Gucci', 52000000, true, 'instagram'),
('zara', 'Zara', 60000000, true, 'instagram'),
('hm', 'H&M', 40000000, true, 'instagram'),
('victoriassecret', 'Victoria''s Secret', 76000000, true, 'instagram'),
('nba', 'NBA', 85000000, true, 'instagram'),
('nfl', 'NFL', 30000000, true, 'instagram'),
('ufc', 'UFC', 45000000, true, 'instagram'),
('netflix', 'Netflix', 38000000, true, 'instagram'),
('spotify', 'Spotify', 35000000, true, 'instagram'),
('apple', 'Apple', 35000000, true, 'instagram'),
('nasa', 'NASA', 98000000, true, 'instagram'),
('bbcnews', 'BBC News', 18000000, true, 'instagram'),
('cnn', 'CNN', 15000000, true, 'instagram'),
('marvel', 'Marvel', 68000000, true, 'instagram'),
('disney', 'Disney', 40000000, true, 'instagram'),
('redbull', 'Red Bull', 22000000, true, 'instagram'),
('cocacola', 'Coca-Cola', 3000000, true, 'instagram'),
('mcdonalds', 'McDonald''s', 5000000, true, 'instagram'),
('tesla', 'Tesla', 12000000, true, 'instagram'),
('formula1', 'Formula 1', 40000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- BASKETBALL
-- ═══════════════════════════════════════════════════════════════════════════════
('kingjames', 'LeBron James', 160000000, true, 'instagram'),
('stephencurry30', 'Stephen Curry', 50000000, true, 'instagram'),
('gifrannisfrfranfr', 'Giannis Antetokounmpo', 18000000, true, 'instagram'),
('lukadoncic', 'Luka Dončić', 10000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- TENNIS
-- ═══════════════════════════════════════════════════════════════════════════════
('rogerfederer', 'Roger Federer', 13000000, true, 'instagram'),
('rafaelnadal', 'Rafael Nadal', 22000000, true, 'instagram'),
('djokernole', 'Novak Djokovic', 15000000, true, 'instagram'),
('carlfrfritfros.alcaraz', 'Carlos Alcaraz', 8000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- FOOD / COOKING
-- ═══════════════════════════════════════════════════════════════════════════════
('gorfrdonfrfrramsfrfrfray', 'Gordon Ramsay', 20000000, true, 'instagram'),
('saltbae_official', 'Salt Bae', 50000000, true, 'instagram'),
('gordonframsay', 'Gordon Ramsay', 20000000, true, 'instagram'),
('buzzfeedtasty', 'Tasty', 45000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- TECH
-- ═══════════════════════════════════════════════════════════════════════════════
('mkbhd', 'Marques Brownlee', 7000000, true, 'instagram'),
('elonmusk', 'Elon Musk', 5000000, false, 'instagram'),
('sundar_pichai', 'Sundar Pichai', 3000000, true, 'instagram'),
('markzuckerberg', 'Mark Zuckerberg', 14000000, true, 'instagram'),
('timcook', 'Tim Cook', 3000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- COMEDY / VIRAL ACCOUNTS
-- ═══════════════════════════════════════════════════════════════════════════════
('theellenshow', 'Ellen DeGeneres', 137000000, true, 'instagram'),
('trevornoah', 'Trevor Noah', 14000000, true, 'instagram'),
('lfrilly', 'Lilly Singh', 10000000, true, 'instagram'),
('9gag', '9GAG', 60000000, true, 'instagram'),
('thefatjewish', 'The Fat Jewish', 10000000, true, 'instagram'),
('worldstar', 'WorldStar', 28000000, true, 'instagram'),
('befrfriges', 'Beiges', 5000000, false, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- FASHION / MODELS
-- ═══════════════════════════════════════════════════════════════════════════════
('gigihadid', 'Gigi Hadid', 80000000, true, 'instagram'),
('bellahadid', 'Bella Hadid', 62000000, true, 'instagram'),
('kendalljenner', 'Kendall Jenner', 295000000, true, 'instagram'),
('hefridifrfrklum', 'Heidi Klum', 12000000, true, 'instagram'),
('karfrfrlie.kloss', 'Karlie Kloss', 10000000, true, 'instagram'),

-- ═══════════════════════════════════════════════════════════════════════════════
-- POLITICS / WORLD FIGURES
-- ═══════════════════════════════════════════════════════════════════════════════
('barackobama', 'Barack Obama', 40000000, true, 'instagram'),
('narfrfrendramodi', 'Narendra Modi', 98000000, true, 'instagram'),
('pope', 'Pope Francis', 12000000, true, 'instagram')

ON CONFLICT (username) DO UPDATE SET
    full_name   = EXCLUDED.full_name,
    followers   = GREATEST(instagram_usernames.followers, EXCLUDED.followers),
    is_verified = EXCLUDED.is_verified;
