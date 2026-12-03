---
layout: portfolio
permalink: /about/
title: About
description: About Krzysztof Kotysz and a practice connecting software engineering, astronomy, infrastructure and photography.
hero_key: about
hero_photo: 2025-10-20_17-30-11
hero_caption: Institute of Astronomy in Wrocław
hero_position: center 48%
---
<header class="page-intro about-intro shell">
  <div class="about-intro__copy">
    <p class="section-index">About</p><h1>Engineering shaped<br> by observation.</h1>
    <p class="page-intro__lead">I work where software, scientific data and physical instruments meet.</p>
  </div>
  <figure class="about-intro__portrait">
    <picture>
      <source srcset="{{ '/assets/images/portfolio/bio-photo.webp' | relative_url }}" type="image/webp">
      <img src="{{ '/assets/images/bio-photo.jpg' | relative_url }}" alt="Portrait of Krzysztof Kotysz on the California coast at sunset" width="900" height="900" decoding="async">
    </picture>
  </figure>
</header>

<section class="about-profile shell section-rule reveal">
  <p class="about-profile__lead">My background in observational astronomy taught me to treat software as part of a larger system: cameras, sensors, networks, data quality, operational constraints and the people who need to understand the result.</p>
  {% include subpage-hero-media.html lazy=true %}
</section>

<section class="professional-record shell section-rule reveal" aria-labelledby="professional-record-title">
  <div><p class="section-index">Research and communication</p><h2 id="professional-record-title">Technical practice,<br> scientific depth.</h2></div>
  <dl>
    <div><dt>Education</dt><dd>PhD in Astronomy in progress at the University of Wrocław, following MSc and BSc degrees in astronomy.</dd></div>
    <div><dt>Publications</dt><dd>Co-author of 13 peer-reviewed papers in major astronomy journals and two proceedings.</dd></div>
    <div><dt>Teaching</dt><dd>University classes in mathematics, astronomy, statistics, <code>Python</code>, <code>Fortran</code> and <code>Linux</code>.</dd></div>
    <div><dt>International work</dt><dd>Technical collaboration, conference talks, posters and workshops across Europe, Asia and the United States.</dd></div>
  </dl>
</section>

<section class="about-personal shell section-rule reveal">
  <div><p class="section-index">Outside work</p><h2>Photography</h2></div>
  <div><p>Photography remains part of this site because it is part of how I observe places, light and technical environments—not a detached archive.</p><a class="text-link" href="{{ '/personal/' | relative_url }}">Photography, blog and teaching</a></div>
</section>
