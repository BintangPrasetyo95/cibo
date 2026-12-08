<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
    <title inertia>CIBO — Cinema Booking</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet">
    @routes
        @viteReactRefresh
    @vite('resources/css/app.css') <!-- BARIS INI WAJIB ADA BIAR TAILWIND CSS NYA MASUK -->
    @vite('resources/js/app.jsx')
    @inertiaHead
  </head>
  <body class="bg-[#221E1B] text-[#F5F2EE] antialiased selection:bg-[#E5C185]/25 selection:text-[#E5C185]">
    @inertia
  </body>
</html>
