<?php
/**
 * Joey Matterhorn - Headless Theme Functions
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Enable theme features required for the WordPress Dashboard and headless APIs.
 */
function jm_headless_theme_setup() {
	add_theme_support( 'post-thumbnails' );
}
add_action( 'after_setup_theme', 'jm_headless_theme_setup' );

if ( ! defined( 'JM_VERCEL_DEPLOY_LOADED' ) ) {
	define( 'JM_VERCEL_DEPLOY_LOADED', true );

	/**
	 * Return the configured Vercel Deploy Hook URL.
	 * Supports optional JM_VERCEL_DEPLOY_HOOK or VERCEL_DEPLOY_HOOK_URL constants in wp-config.php,
	 * falling back to the value saved under Settings -> Vercel Deploy.
	 */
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

	/**
	 * Sanitize and validate the Vercel Deploy Hook URL setting.
	 */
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

	/**
	 * Send a POST request to the configured Vercel Deploy Hook.
	 *
	 * @param string $reason   Short description of what triggered the deploy.
	 * @param bool   $blocking True for manual test button; false for background publish triggers.
	 * @return array|WP_Error|bool
	 */
	function jm_trigger_vercel_deploy( $reason = '', $blocking = false ) {
		$hook_url = jm_get_vercel_deploy_hook_url();
		if ( '' === $hook_url ) {
			return new WP_Error( 'jm_missing_hook', 'No Vercel Deploy Hook URL is configured.' );
		}

		// Prevent rapid duplicate builds from multi-step Gutenberg / meta-box saves.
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

	/**
	 * Queue a single Vercel rebuild to fire on PHP shutdown so post meta,
	 * featured images, and categories are fully committed before Vercel fetches.
	 */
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

	/**
	 * Trigger rebuild when a post or page is published (including scheduled posts),
	 * updated while published, or unpublished/trashed.
	 */
	function jm_on_post_status_transition( $new_status, $old_status, $post ) {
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
	}
	add_action( 'transition_post_status', 'jm_on_post_status_transition', 20, 3 );

	/**
	 * Trigger rebuild if a published post or page is permanently deleted bypassing trash.
	 */
	function jm_on_before_delete_post( $post_id ) {
		$post = get_post( $post_id );
		if ( ! ( $post instanceof WP_Post ) ) {
			return;
		}

		if ( in_array( $post->post_type, array( 'post', 'page' ), true ) && 'publish' === $post->post_status ) {
			jm_queue_vercel_deploy( sprintf( '%s #%d deleted', ucfirst( $post->post_type ), $post->ID ) );
		}
	}
	add_action( 'before_delete_post', 'jm_on_before_delete_post', 10, 1 );

	/**
	 * Trigger rebuild when blog categories are edited or deleted.
	 */
	function jm_on_category_change( $term_id ) {
		jm_queue_vercel_deploy( sprintf( 'Category #%d changed', (int) $term_id ) );
	}
	add_action( 'edited_category', 'jm_on_category_change', 10, 1 );
	add_action( 'delete_category', 'jm_on_category_change', 10, 1 );

	/**
	 * Register Settings -> Vercel Deploy admin page and option.
	 */
	function jm_register_vercel_deploy_settings() {
		register_setting(
			'jm_vercel_deploy_group',
			'jm_vercel_deploy_hook_url',
			array(
				'type'              => 'string',
				'sanitize_callback' => 'jm_sanitize_vercel_deploy_hook_url',
				'default'           => '',
			)
		);
	}
	add_action( 'admin_init', 'jm_register_vercel_deploy_settings' );

	function jm_add_vercel_deploy_menu() {
		add_options_page(
			'Vercel Deploy Settings',
			'Vercel Deploy',
			'manage_options',
			'jm-vercel-deploy',
			'jm_render_vercel_deploy_page'
		);
	}
	add_action( 'admin_menu', 'jm_add_vercel_deploy_menu' );

	/**
	 * Handle manual "Trigger Rebuild Now" action from WP Admin.
	 */
	function jm_handle_manual_vercel_deploy() {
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
	}
	add_action( 'admin_post_jm_trigger_vercel_deploy', 'jm_handle_manual_vercel_deploy' );

	/**
	 * Render Settings -> Vercel Deploy page.
	 */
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
				<div class="notice notice-success is-dismissible">
					<p><strong>Rebuild triggered!</strong> Vercel accepted the deploy hook (HTTP <?php echo esc_html( (string) $deploy_code ); ?>). Your frontend should update within 1–2 minutes.</p>
				</div>
			<?php elseif ( 'error' === $deploy_status ) : ?>
				<div class="notice notice-error is-dismissible">
					<p><strong>Rebuild failed:</strong> <?php echo esc_html( $deploy_msg ); ?></p>
				</div>
			<?php endif; ?>

			<form method="post" action="options.php">
				<?php settings_fields( 'jm_vercel_deploy_group' ); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row">
							<label for="jm_vercel_deploy_hook_url">Vercel Deploy Hook URL</label>
						</th>
						<td>
							<?php if ( $via_const ) : ?>
								<p><strong>Configured via constant in <code>wp-config.php</code>.</strong></p>
							<?php else : ?>
								<input
									name="jm_vercel_deploy_hook_url"
									id="jm_vercel_deploy_hook_url"
									type="url"
									class="regular-text code"
									style="width: 100%; max-width: 640px;"
									placeholder="https://api.vercel.com/v1/integrations/deploy/..."
									value="<?php echo esc_attr( $hook_url ); ?>"
								/>
								<p class="description">Create this in Vercel under <strong>Project Settings &rarr; Git &rarr; Deploy Hooks</strong> for your production branch.</p>
							<?php endif; ?>
						</td>
					</tr>
				</table>
				<?php
				if ( ! $via_const ) {
					submit_button( 'Save Deploy Hook' );
				}
				?>
			</form>

			<hr />

			<h2>Manual Rebuild &amp; Status</h2>
			<?php if ( is_array( $last_run ) && ! empty( $last_run['time'] ) ) : ?>
				<p>
					<strong>Last triggered:</strong> <?php echo esc_html( $last_run['time'] ); ?><br />
					<strong>Trigger:</strong> <?php echo esc_html( isset( $last_run['reason'] ) ? $last_run['reason'] : '' ); ?><br />
					<strong>Result:</strong> <?php echo esc_html( isset( $last_run['status'] ) ? $last_run['status'] : '' ); ?>
				</p>
			<?php else : ?>
				<p>No deploy hooks have been triggered yet.</p>
			<?php endif; ?>

			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="jm_trigger_vercel_deploy" />
				<?php wp_nonce_field( 'jm_trigger_vercel_deploy_nonce' ); ?>
				<?php
				submit_button(
					'Trigger Rebuild Now',
					'secondary',
					'submit',
					false,
					'' === $hook_url ? array( 'disabled' => 'disabled' ) : array()
				);
				?>
			</form>
		</div>
		<?php
	}
}
