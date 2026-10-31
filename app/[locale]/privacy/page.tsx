import { getTranslations, setRequestLocale } from 'next-intl/server'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { Metadata } from 'next'

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;
    const tx = await getTranslations({ locale, namespace: 'legal.privacy_page' })

    return {
        title: tx('privacy_policy_viralhighlight'),
        description: tx('how_viralhighlight_collects_uses_and_protects'),
    }
}

export default async function PrivacyPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale)
    const tx = await getTranslations('legal.privacy_page')

    return (
        <div className="flex min-h-screen flex-col bg-white dark:bg-slate-950">
            <Navbar />
            <main className="flex-grow">
                <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                        {tx('privacy_policy')}
                    </h1>
                    <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                        {tx('last_updated_may_30_2026')}
                    </p>
                    <p className="mt-4 text-slate-600 dark:text-slate-400 leading-relaxed">
                        {tx('this_privacy_policy_describes_how_viralhighlight')}
                    </p>

                    <div className="mt-10 space-y-10 text-slate-600 dark:text-slate-400 leading-relaxed">

                        {/* 1 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n1_data_controller')}
                            </h2>
                            <p>
                                {tx('the_data_controller_responsible_for_your')}
                            </p>
                            <p className="mt-2">
                                <strong>ViralHighlight</strong><br />
                                <a href="mailto:info@viralhighlight.com" className="text-brand-600 hover:underline">info@viralhighlight.com</a>
                            </p>
                        </section>

                        {/* 2 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n2_data_we_collect')}
                            </h2>
                            <p className="font-semibold text-slate-700 dark:text-slate-300 mt-3">
                                {tx('account_data')}
                            </p>
                            <ul className="mt-1 space-y-1 list-disc list-inside">
                                <li>{tx('email_address')}</li>
                                <li>{tx('username')}</li>
                                <li>{tx('password_stored_as_bcrypt_hash_never')}</li>
                                <li>{tx('avatar_url_only_for_google_oauth')}</li>
                            </ul>
                            <p className="font-semibold text-slate-700 dark:text-slate-300 mt-4">
                                {tx('billing_data')}
                            </p>
                            <ul className="mt-1 space-y-1 list-disc list-inside">
                                <li>{tx('stripe_customer_id')}</li>
                                <li>{tx('subscription_plan_free_pro')}</li>
                                <li>{tx('remaining_and_consumed_credits')}</li>
                                <li className="font-medium text-slate-700 dark:text-slate-300">{tx('note_credit_card_data_is_managed')}</li>
                            </ul>
                            <p className="font-semibold text-slate-700 dark:text-slate-300 mt-4">
                                {tx('usage_data')}
                            </p>
                            <ul className="mt-1 space-y-1 list-disc list-inside">
                                <li>{tx('ai_generation_history_tool_used_inputs')}</li>
                                <li>{tx('result_ratings')}</li>
                                <li>{tx('login_count_and_last_access_date')}</li>
                                <li>{tx('satisfaction_survey_responses_if_you_complete')}</li>
                            </ul>
                            <p className="font-semibold text-slate-700 dark:text-slate-300 mt-4">
                                {tx('technical_data')}
                            </p>
                            <ul className="mt-1 space-y-1 list-disc list-inside">
                                <li>{tx('ip_address_and_browser_type_access')}</li>
                                <li>{tx('session_data_httponly_jwt_token_expires')}</li>
                                <li>{tx('technical_error_logs_via_sentry')}</li>
                            </ul>
                            <p className="font-semibold text-slate-700 dark:text-slate-300 mt-4">
                                {tx('analytics_data')}
                            </p>
                            <ul className="mt-1 space-y-1 list-disc list-inside">
                                <li>{tx('pages_visited_and_interactions_vercel_analytics')}</li>
                            </ul>
                        </section>

                        {/* 3 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n3_how_we_use_your_data')}
                            </h2>
                            <ul className="space-y-1 list-disc list-inside">
                                <li>{tx('provide_operate_and_maintain_the_service')}</li>
                                <li>{tx('manage_your_account_and_authentication')}</li>
                                <li>{tx('process_payments_and_manage_subscriptions_through')}</li>
                                <li>{tx('personalize_ai_generations_with_examples_you')}</li>
                                <li>{tx('send_transactional_emails_welcome_payment_confirmation')}</li>
                                <li>{tx('detect_prevent_and_investigate_fraud_and')}</li>
                                <li>{tx('monitor_technical_errors_and_improve_platform')}</li>
                                <li>{tx('aggregated_and_anonymous_usage_analytics_to')}</li>
                                <li>{tx('comply_with_legal_and_tax_obligations')}</li>
                            </ul>
                        </section>

                        {/* 4 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n4_legal_basis_for_processing_gdpr')}
                            </h2>
                            <ul className="space-y-2 list-disc list-inside">
                                <li>
                                    <strong>{tx('performance_of_a_contract_art_6')}</strong>{' '}
                                    {tx('account_management_credits_billing_and_ai')}
                                </li>
                                <li>
                                    <strong>{tx('legitimate_interests_art_6_1_f')}</strong>{' '}
                                    {tx('platform_security_fraud_prevention_service_improvement')}
                                </li>
                                <li>
                                    <strong>{tx('legal_obligation_art_6_1_c')}</strong>{' '}
                                    {tx('accounting_records_and_tax_compliance_7')}
                                </li>
                            </ul>
                        </section>

                        {/* 5 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n5_data_sharing_with_third_parties')}
                            </h2>
                            <p className="mb-3">
                                {tx('we_do_not_sell_rent_or')}
                            </p>
                            <div className="space-y-3">
                                <div>
                                    <strong>Stripe</strong> — {tx('payment_processing_receives_email_and_billing')}{' '}
                                    <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">stripe.com/privacy</a>
                                </div>
                                <div>
                                    <strong>Google</strong> — {tx('oauth_authentication_optional_if_you_choose')}{' '}
                                    <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">policies.google.com/privacy</a>
                                </div>
                                <div>
                                    <strong>OpenAI / Groq</strong> — {tx('ai_content_generation_the_inputs_and')}{' '}
                                    <a href="https://openai.com/policies/api-data-usage-policies" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">openai.com/policies</a>
                                </div>
                                <div>
                                    <strong>Vercel</strong> — {tx('hosting_cdn_and_cookie_free_analytics')}{' '}
                                    <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">vercel.com/legal/privacy-policy</a>
                                </div>
                                <div>
                                    <strong>Sentry</strong> — {tx('error_monitoring_receives_stack_traces_and')}{' '}
                                    <a href="https://sentry.io/privacy/" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">sentry.io/privacy</a>
                                </div>
                                <div>
                                    <strong>Neon</strong> — {tx('serverless_postgresql_database_where_all_user')}{' '}
                                    <a href="https://neon.tech/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">neon.tech/privacy-policy</a>
                                </div>
                            </div>
                            <p className="mt-3">
                                {tx('we_may_also_disclose_data_if')}
                            </p>
                        </section>

                        {/* 6 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n6_data_retention')}
                            </h2>
                            <ul className="space-y-1 list-disc list-inside">
                                <li><strong>{tx('account_data')}</strong> {tx('for_the_duration_of_the_account')}</li>
                                <li><strong>{tx('generation_history')}</strong> {tx('n24_months')}</li>
                                <li><strong>{tx('error_logs_sentry')}</strong> {tx('n30_days')}</li>
                                <li><strong>{tx('accounting_records')}</strong> {tx('n7_years_spanish_tax_obligation')}</li>
                                <li><strong>{tx('session_data_jwt')}</strong> {tx('n30_day_expiration')}</li>
                            </ul>
                            <p className="mt-3">
                                {tx('after_the_retention_periods_data_is')}
                            </p>
                        </section>

                        {/* 7 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n7_your_rights_gdpr')}
                            </h2>
                            <p className="mb-3">
                                {tx('if_you_reside_in_the_european')}
                            </p>
                            <ul className="space-y-2 list-disc list-inside">
                                <li><strong>{tx('access_art_15')}</strong> {tx('request_a_copy_of_the_data')}</li>
                                <li><strong>{tx('rectification_art_16')}</strong> {tx('correct_inaccurate_or_incomplete_data')}</li>
                                <li><strong>{tx('erasure_right_to_be_forgotten_art')}</strong> {tx('delete_your_account_and_data_from')}</li>
                                <li><strong>{tx('portability_art_20')}</strong> {tx('receive_your_data_in_a_structured')}</li>
                                <li><strong>{tx('restriction_of_processing_art_18')}</strong> {tx('request_restriction_of_processing_while_a')}</li>
                                <li><strong>{tx('objection_art_21')}</strong> {tx('object_to_processing_based_on_our')}</li>
                                <li><strong>{tx('withdraw_consent')}</strong> {tx('at_any_time_without_affecting_the')}</li>
                            </ul>
                            <p className="mt-4">
                                {tx('to_exercise_any_of_these_rights')}
                                <a href="mailto:info@viralhighlight.com" className="text-brand-600 hover:underline">info@viralhighlight.com</a>.
                                {' '}{tx('we_will_respond_within_a_maximum')}
                            </p>
                            <p className="mt-3">
                                {tx('you_also_have_the_right_to')}
                                <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">aepd.es</a>.
                            </p>
                        </section>

                        {/* 8 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n8_ccpa_rights_california_residents')}
                            </h2>
                            <p className="mb-3">
                                {tx('if_you_reside_in_california_usa')}
                            </p>
                            <ul className="space-y-1 list-disc list-inside">
                                <li>{tx('right_to_know_what_personal_data')}</li>
                                <li>{tx('right_to_request_deletion_of_your')}</li>
                                <li>{tx('right_to_non_discrimination_for_exercising')}</li>
                            </ul>
                            <p className="mt-3">
                                {tx('viralhighlight_does_not_sell_personal_data')}
                                <a href="mailto:info@viralhighlight.com" className="text-brand-600 hover:underline">info@viralhighlight.com</a>.
                            </p>
                        </section>

                        {/* 9 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n9_cookies_and_tracking_technologies')}
                            </h2>
                            <ul className="space-y-3">
                                <li>
                                    <strong>{tx('essential_cookies_session')}</strong>{' '}
                                    {tx('we_use_an_httponly_cookie_to')}
                                </li>
                                <li>
                                    <strong>{tx('analytics_vercel_web_analytics')}</strong>{' '}
                                    {tx('we_use_vercel_analytics_a_privacy')}
                                </li>
                                <li>
                                    <strong>{tx('google_adsense_potential')}</strong>{' '}
                                    {tx('the_site_may_load_the_google')}
                                </li>
                            </ul>
                            <p className="mt-3">
                                {tx('we_do_not_use_tracking_pixels')}
                            </p>
                        </section>

                        {/* 10 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n10_data_security')}
                            </h2>
                            <p>{tx('we_implement_appropriate_technical_and_organizational')}</p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{tx('passwords_stored_with_bcrypt_hash_cost')}</li>
                                <li>{tx('sessions_managed_with_jwts_signed_with')}</li>
                                <li>{tx('all_communications_encrypted_with_tls_https')}</li>
                                <li>{tx('neon_database_with_access_restricted_by')}</li>
                                <li>{tx('periodic_security_reviews_and_dependency_updates')}</li>
                            </ul>
                            <p className="mt-3">
                                {tx('no_system_is_100_secure_in')}
                            </p>
                        </section>

                        {/* 11 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n11_international_data_transfers')}
                            </h2>
                            <p>
                                {tx('some_of_our_providers_stripe_google')}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{tx('standard_contractual_clauses_sccs_approved_by')}</li>
                                <li>{tx('the_eu_u_s_data_privacy')}</li>
                            </ul>
                        </section>

                        {/* 12 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n12_children_s_privacy')}
                            </h2>
                            <p>
                                {tx('the_service_is_not_directed_at')}
                            </p>
                        </section>

                        {/* 13 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n13_changes_to_this_policy')}
                            </h2>
                            <p>
                                {tx('we_may_update_this_privacy_policy')}
                            </p>
                        </section>

                        {/* 14 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n14_contact_and_data_protection')}
                            </h2>
                            <p>
                                {tx('for_any_questions_about_this_privacy')}
                            </p>
                            <p className="mt-3">
                                <strong>ViralHighlight</strong><br />
                                {tx('data_controller')}<br />
                                <a href="mailto:info@viralhighlight.com" className="text-brand-600 hover:underline">info@viralhighlight.com</a>
                            </p>
                            <p className="mt-3">
                                {tx('we_commit_to_responding_to_all')}
                            </p>
                        </section>

                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
