<?php
/**
 * Plugin Name: Joey Matterhorn Headless WordPress Configuration
 * Description: Configures CORS headers, WPGraphQL query limits, ACF/Page GraphQL fields, Featured Images, and debounced Vercel deploy webhooks.
 * Version: 1.0.0
 * Author: Joey Matterhorn Engineering
 *
 * Deployment Path on WordPress Server: wp-content/mu-plugins/headless-cms-config.php
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * 1. ENSURE FEATURED IMAGES (POST THUMBNAILS) ARE ALWAYS ENABLED
 * Why: Guarantees editors always see the Featured Image panel even if the active theme changes.
 */
add_action( 'after_setup_theme', function() {
	add_theme_support( 'post-thumbnails' );
} );

/**
 * 2. INCREASE WPGRAPHQL MAX QUERY LIMIT
 * Why: By default, WPGraphQL caps queries at 100 items. Raising this to 500 allows Astro
 * to fetch all 169+ blog posts and pages in a single build-time request.
 */
add_filter( 'graphql_connection_max_query_amount', function( $amount, $source, $args, $context, $info ) {
	return 500;
}, 10, 5 );

/**
 * 3. CONFIGURE CORS HEADERS FOR FRONTEND & VERCEL PREVIEW DOMAINS
 * Why: Allows browser-based React forms (ContactForm) on joeymatterhorn.com
 * and Vercel preview URLs to send POST requests to /graphql and /wp-json.
 */
add_action( 'init', function() {
	$allowed_origins = [
		'https://joeymatterhorn.com',
		'https://www.joeymatterhorn.com',
		'http://localhost:4321',
		'http://localhost:3000',
	];

	$origin = isset( $_SERVER['HTTP_ORIGIN'] ) ? $_SERVER['HTTP_ORIGIN'] : '';

	// Also allow any *.vercel.app preview deployment URL
	$is_vercel_preview = (bool) preg_match( '/^https:\/\/[a-z0-9-]+\.vercel\.app$/i', $origin );

	if ( in_array( $origin, $allowed_origins, true ) || $is_vercel_preview ) {
		header( 'Access-Control-Allow-Origin: ' . $origin );
		header( 'Access-Control-Allow-Methods: POST, GET, OPTIONS' );
		header( 'Access-Control-Allow-Headers: Content-Type, Authorization, X-WP-Nonce' );
		header( 'Access-Control-Allow-Credentials: true' );
	}

	// Immediately resolve preflight OPTIONS requests with HTTP 200
	if ( isset( $_SERVER['REQUEST_METHOD'] ) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS' ) {
		status_header( 200 );
		exit;
	}
} );

/**
 * 4. REGISTER STRUCTURED ACF FIELDS FOR HOME & ABOUT PAGES IN CODE
 * Why: Registering these fields via PHP guarantees the headless site immediately has
 * the exact GraphQL schema expected by index.astro and about.astro.
 */
add_action( 'acf/init', function() {
	if ( ! function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}

	acf_add_local_field_group( [
		'key'                                   => 'group_template_page_sections',
		'title'                                 => 'Template Page Content (Headless)',
		'show_in_graphql'                       => 1,
		'graphql_field_name'                    => 'templatePageFields',
		'map_graphql_types_from_location_rules' => 0,
		'fields'                                => [
			[
				'key'             => 'field_hero_kicker',
				'label'           => 'Hero Kicker (Small Eyebrow Text)',
				'name'            => 'heroKicker',
				'type'            => 'text',
				'show_in_graphql' => 1,
				'default_value'   => "JOEY MATTERHORN'S MARKETING ACADEMY",
			],
			[
				'key'             => 'field_hero_headline',
				'label'           => 'Hero Headline (H1)',
				'name'            => 'heroHeadline',
				'type'            => 'text',
				'show_in_graphql' => 1,
				'default_value'   => 'Learn Marketing. Implement the Tools. Scale Without Guesswork.',
			],
			[
				'key'             => 'field_hero_subheadline',
				'label'           => 'Hero Subheadline (Lead Paragraph)',
				'name'            => 'heroSubheadline',
				'type'            => 'textarea',
				'show_in_graphql' => 1,
				'default_value'   => 'Start with $9/mo Academy courses, add internal SaaS lead tools at $99/mo, or scale SMS, email, and call center systems with direct technical support at $999/mo.',
			],
			[
				'key'             => 'field_primary_cta_label',
				'label'           => 'Primary CTA Button Label',
				'name'            => 'primaryCtaLabel',
				'type'            => 'text',
				'show_in_graphql' => 1,
				'default_value'   => 'Join the Academy',
			],
			[
				'key'             => 'field_primary_cta_url',
				'label'           => 'Primary CTA Button URL',
				'name'            => 'primaryCtaUrl',
				'type'            => 'text',
				'show_in_graphql' => 1,
				'default_value'   => 'https://www.skool.com/joe-delfgauw/about',
			],
		],
		'location'                              => [
			[
				[
					'param'    => 'post_type',
					'operator' => '==',
					'value'    => 'page',
				],
			],
		],
	] );
} );

/**
 * 5. AUTOMATED VERCEL DEPLOY HOOK (SHUTDOWN-DEFERRED, DEBOUNCED, ADMIN UI)
 * Guarded with JM_VERCEL_DEPLOY_LOADED so it coexists safely with wordpress-headless-theme/functions.php
 * and also survives if an administrator switches themes.
 */
if ( ! defined( 'JM_VERCEL_DEPLOY_LOADED' ) ) {
	define( 'JM_VERCEL_DEPLOY_LOADED', true );

	function jm_get_vercel_deploy_hook_url() {
		foreach ( array( 'JM_VERCEL_DEPLOY_HOOK', 'VERCEL_DEPLOY_HOOK_URL' ) as $const_name ) {
			if ( defined( $const_name ) && is_string( constant( $const_name ) ) ) {
				$from_const = trim( constant( $const_name ) );
				if ( '' !== $from_const ) {
					return $from_const;
				}
			}
		}

		$saved = get_option( 'jm_vercel_deploy_hook_url', '' );
		return is_string( $saved ) ? trim( $saved ) : '';
	}

	function jm_sanitize_vercel_deploy_hook_url( $value ) {
		$raw = is_string( $value ) ? trim( $value ) : '';
		if ( '' === $raw ) {
			return '';
		}

		$clean  = esc_url_raw( $raw, array( 'https' ) );
		$parsed = wp_parse_url( $clean );

		if ( empty( $parsed['scheme'] ) || 'https' !== strtolower( $parsed['scheme'] ) || empty( $parsed['host'] ) ) {
			add_settings_error(
				'jm_vercel_deploy_hook_url',
				'jm_invalid_hook_url',
				'Please enter a valid HTTPS Vercel Deploy Hook URL (starting with https://).',
				'error'
			);
			return get_option( 'jm_vercel_deploy_hook_url', '' );
		}

		return $clean;
	}

	function jm_trigger_vercel_deploy( $reason = '', $blocking = false ) {
		$hook_url = jm_get_vercel_deploy_hook_url();
		if ( '' === $hook_url ) {
			return new WP_Error( 'jm_missing_hook', 'No Vercel Deploy Hook URL is configured.' );
		}

		if ( ! $blocking && get_transient( 'jm_vercel_deploy_lock' ) ) {
			return false;
		}

		if ( ! $blocking ) {
			set_transient( 'jm_vercel_deploy_lock', time(), 15 );
		}

		$response = wp_remote_post(
			$hook_url,
			array(
				'blocking' => (bool) $blocking,
				'timeout'  => $blocking ? 10 : 5,
				'headers'  => array(
					'User-Agent' => 'JoeyMatterhorn-WordPress-Headless/1.0',
				),
			)
		);

		$status = 'Dispatched (async)';
		if ( is_wp_error( $response ) ) {
			$status = 'Error: ' . $response->get_error_message();
		} elseif ( $blocking ) {
			$code   = wp_remote_retrieve_response_code( $response );
			$status = 'HTTP ' . ( $code ? (string) $code : 'Unknown' );
		}

		update_option(
			'jm_vercel_deploy_last_run',
			array(
				'time'   => current_time( 'mysql' ),
				'reason' => sanitize_text_field( (string) $reason ),
				'status' => sanitize_text_field( $status ),
			),
			false
		);

		return $response;
	}

	function jm_queue_vercel_deploy( $reason ) {
		if ( '' === jm_get_vercel_deploy_hook_url() ) {
			return;
		}

		if ( ! isset( $GLOBALS['jm_pending_vercel_deploy'] ) ) {
			$GLOBALS['jm_pending_vercel_deploy'] = $reason;
			add_action( 'shutdown', 'jm_flush_pending_vercel_deploy', 99 );
		}
	}

	function jm_flush_pending_vercel_deploy() {
		if ( ! empty( $GLOBALS['jm_pending_vercel_deploy'] ) ) {
			$reason = $GLOBALS['jm_pending_vercel_deploy'];
			unset( $GLOBALS['jm_pending_vercel_deploy'] );
			jm_trigger_vercel_deploy( $reason, false );
		}
	}

	add_action( 'transition_post_status', function( $new_status, $old_status, $post ) {
		if ( ! ( $post instanceof WP_Post ) ) {
			return;
		}

		if ( ! in_array( $post->post_type, array( 'post', 'page' ), true ) ) {
			return;
		}

		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || wp_is_post_revision( $post->ID ) || wp_is_post_autosave( $post->ID ) ) {
			return;
		}

		if ( 'publish' !== $new_status && 'publish' !== $old_status ) {
			return;
		}

		jm_queue_vercel_deploy( sprintf( '%s #%d (%s -> %s)', ucfirst( $post->post_type ), $post->ID, $old_status, $new_status ) );
	}, 20, 3 );

	add_action( 'before_delete_post', function( $post_id ) {
		$post = get_post( $post_id );
		if ( ( $post instanceof WP_Post ) && in_array( $post->post_type, array( 'post', 'page' ), true ) && 'publish' === $post->post_status ) {
			jm_queue_vercel_deploy( sprintf( '%s #%d deleted', ucfirst( $post->post_type ), $post->ID ) );
		}
	}, 10, 1 );

	$jm_on_category_change = function( $term_id ) {
		jm_queue_vercel_deploy( sprintf( 'Category #%d changed', (int) $term_id ) );
	};
	add_action( 'edited_category', $jm_on_category_change, 10, 1 );
	add_action( 'delete_category', $jm_on_category_change, 10, 1 );

	add_action( 'admin_init', function() {
		register_setting(
			'jm_vercel_deploy_group',
			'jm_vercel_deploy_hook_url',
			array(
				'type'              => 'string',
				'sanitize_callback' => 'jm_sanitize_vercel_deploy_hook_url',
				'default'           => '',
			)
		);
	} );

	add_action( 'admin_menu', function() {
		add_options_page(
			'Vercel Deploy Settings',
			'Vercel Deploy',
			'manage_options',
			'jm-vercel-deploy',
			'jm_render_vercel_deploy_page'
		);
	} );

	add_action( 'admin_post_jm_trigger_vercel_deploy', function() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Unauthorized.' );
		}

		check_admin_referer( 'jm_trigger_vercel_deploy_nonce' );

		$result   = jm_trigger_vercel_deploy( 'Manual rebuild from WP Admin', true );
		$redirect = admin_url( 'options-general.php?page=jm-vercel-deploy' );

		if ( is_wp_error( $result ) ) {
			$redirect = add_query_arg(
				array(
					'jm_deploy' => 'error',
					'jm_msg'    => rawurlencode( $result->get_error_message() ),
				),
				$redirect
			);
		} else {
			$code = (int) wp_remote_retrieve_response_code( $result );
			if ( $code >= 200 && $code < 300 ) {
				$redirect = add_query_arg(
					array(
						'jm_deploy' => 'ok',
						'jm_code'   => $code,
					),
					$redirect
				);
			} else {
				$redirect = add_query_arg(
					array(
						'jm_deploy' => 'error',
						'jm_msg'    => rawurlencode( 'Vercel returned HTTP ' . $code ),
					),
					$redirect
				);
			}
		}

		wp_safe_redirect( $redirect );
		exit;
	} );

	function jm_render_vercel_deploy_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		$via_const = ( defined( 'JM_VERCEL_DEPLOY_HOOK' ) && is_string( JM_VERCEL_DEPLOY_HOOK ) && '' !== trim( JM_VERCEL_DEPLOY_HOOK ) )
			|| ( defined( 'VERCEL_DEPLOY_HOOK_URL' ) && is_string( VERCEL_DEPLOY_HOOK_URL ) && '' !== trim( VERCEL_DEPLOY_HOOK_URL ) );
		$hook_url  = jm_get_vercel_deploy_hook_url();
		$last_run  = get_option( 'jm_vercel_deploy_last_run', array() );

		$deploy_status = isset( $_GET['jm_deploy'] ) ? sanitize_key( wp_unslash( $_GET['jm_deploy'] ) ) : '';
		$deploy_code   = isset( $_GET['jm_code'] ) ? absint( $_GET['jm_code'] ) : 0;
		$deploy_msg    = isset( $_GET['jm_msg'] ) ? sanitize_text_field( wp_unslash( $_GET['jm_msg'] ) ) : '';
		?>
		<div class="wrap">
			<h1>Vercel Deploy Settings</h1>
			<p>Automatically rebuilds the Astro frontend on Vercel whenever content is published (including scheduled posts), updated, or unpublished.</p>

			<?php if ( 'ok' === $deploy_status ) : ?>
				<div class="notice notice-success is-dismissible"><p><strong>Rebuild triggered!</strong> Vercel accepted the deploy hook (HTTP <?php echo esc_html( (string) $deploy_code ); ?>).</p></div>
			<?php elseif ( 'error' === $deploy_status ) : ?>
				<div class="notice notice-error is-dismissible"><p><strong>Rebuild failed:</strong> <?php echo esc_html( $deploy_msg ); ?></p></div>
			<?php endif; ?>

			<form method="post" action="options.php">
				<?php settings_fields( 'jm_vercel_deploy_group' ); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row"><label for="jm_vercel_deploy_hook_url">Vercel Deploy Hook URL</label></th>
						<td>
							<?php if ( $via_const ) : ?>
								<p><strong>Configured via constant in <code>wp-config.php</code>.</strong></p>
							<?php else : ?>
								<input name="jm_vercel_deploy_hook_url" id="jm_vercel_deploy_hook_url" type="url" class="regular-text code" style="width: 100%; max-width: 640px;" placeholder="https://api.vercel.com/v1/integrations/deploy/..." value="<?php echo esc_attr( $hook_url ); ?>" />
								<p class="description">Create this in Vercel under <strong>Project Settings &rarr; Git &rarr; Deploy Hooks</strong> for your production branch.</p>
							<?php endif; ?>
						</td>
					</tr>
				</table>
				<?php if ( ! $via_const ) { submit_button( 'Save Deploy Hook' ); } ?>
			</form>

			<hr />
			<h2>Manual Rebuild &amp; Status</h2>
			<?php if ( is_array( $last_run ) && ! empty( $last_run['time'] ) ) : ?>
				<p><strong>Last triggered:</strong> <?php echo esc_html( $last_run['time'] ); ?><br />
				<strong>Trigger:</strong> <?php echo esc_html( isset( $last_run['reason'] ) ? $last_run['reason'] : '' ); ?><br />
				<strong>Result:</strong> <?php echo esc_html( isset( $last_run['status'] ) ? $last_run['status'] : '' ); ?></p>
			<?php else : ?>
				<p>No deploy hooks have been triggered yet.</p>
			<?php endif; ?>

			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="jm_trigger_vercel_deploy" />
				<?php wp_nonce_field( 'jm_trigger_vercel_deploy_nonce' ); ?>
				<?php submit_button( 'Trigger Rebuild Now', 'secondary', 'submit', false, '' === $hook_url ? array( 'disabled' => 'disabled' ) : array() ); ?>
			</form>
		</div>
		<?php
	}
}
