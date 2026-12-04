<?php
// wordpress-headless-theme/index.php
// Redirect accidental direct hits on the headless WordPress domain to the Astro frontend.
$frontend_url = 'https://joeymatterhorn.com/';

header( 'HTTP/1.1 301 Moved Permanently' );
header( 'Location: ' . $frontend_url );
exit();
