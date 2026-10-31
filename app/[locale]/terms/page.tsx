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
    const tx = await getTranslations({ locale, namespace: 'legal.terms_page' })

    return {
        title: tx('terms_of_service_viralhighlight'),
        description: tx('terms_and_conditions_for_using_viralhighlight'),
    }
}

export default async function TermsPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale)
    const tx = await getTranslations('legal.terms_page')

    return (
        <div className="flex min-h-screen flex-col bg-white dark:bg-slate-950">
            <Navbar />
            <main className="flex-grow">
                <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                        {tx('terms_of_service')}
                    </h1>
                    <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                        {tx('last_updated_may_30_2026')}
                    </p>

                    <div className="mt-10 space-y-10 text-slate-600 dark:text-slate-400 leading-relaxed">

                        {/* 1 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n1_acceptance_of_terms')}
                            </h2>
                            <p>
                                {tx('by_accessing_or_using_viralhighlight_the')}
                            </p>
                        </section>

                        {/* 2 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n2_description_of_service')}
                            </h2>
                            <p>
                                {tx('viralhighlight_is_a_saas_platform_offering')}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li><strong>{tx('free_plan')}</strong> {tx('n50_credits_month_access_to_basic')}</li>
                                <li><strong>{tx('pro_monthly_plan')}</strong> {tx('n1_500_credits_month_at_49')}</li>
                                <li><strong>{tx('pro_annual_plan')}</strong> {tx('n20_000_credits_year_at_480')}</li>
                            </ul>
                            <p className="mt-3">
                                {tx('we_reserve_the_right_to_modify')}
                            </p>
                        </section>

                        {/* 3 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n3_account_registration')}
                            </h2>
                            <p>
                                {tx('to_access_the_service_features_you')}
                            </p>
                        </section>

                        {/* 4 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n4_credits_and_usage')}
                            </h2>
                            <p>
                                {tx('the_service_operates_on_a_credit')}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{tx('are_allocated_at_the_start_of')}</li>
                                <li>{tx('do_not_roll_over_between_billing')}</li>
                                <li>{tx('unused_credits_expire_at_the_end')}</li>
                                <li>{tx('are_non_transferable_and_not_redeemable')}</li>
                            </ul>
                        </section>

                        {/* 5 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n5_subscription_plans_and_billing')}
                            </h2>
                            <p>
                                {tx('pro_subscriptions_are_billed_in_advance')}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{tx('prices_are_displayed_in_euros_eur')}</li>
                                <li>{tx('subscriptions_renew_automatically_unless_you_cancel')}</li>
                                <li>{tx('prices_may_be_modified_with_at')}</li>
                                <li>{tx('failed_payments_may_result_in_suspension')}</li>
                            </ul>
                        </section>

                        {/* 6 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n6_cancellation_and_refunds')}
                            </h2>
                            <p>
                                {tx('you_may_cancel_your_subscription_at')}
                            </p>
                            <p className="mt-3">
                                <strong>{tx('refund_policy')}</strong>{' '}
                                {tx('we_offer_a_full_refund_within')}
                            </p>
                            <p className="mt-3">
                                {tx('refunds_do_not_apply_to_partial')}
                            </p>
                        </section>

                        {/* 7 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n7_ai_generated_content')}
                            </h2>
                            <p>
                                {tx('content_generated_by_our_ai_tools')}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{tx('viralhighlight_does_not_claim_ownership_of')}</li>
                                <li>{tx('the_prompts_and_inputs_you_submit')}</li>
                                <li>{tx('do_not_use_the_service_to')}</li>
                            </ul>
                        </section>

                        {/* 8 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n8_acceptable_use_policy')}
                            </h2>
                            <p>{tx('the_following_are_strictly_prohibited')}</p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{tx('using_the_service_to_generate_mass')}</li>
                                <li>{tx('attempting_to_reverse_engineer_decompile_or')}</li>
                                <li>{tx('reselling_sublicensing_or_distributing_the_service')}</li>
                                <li>{tx('automating_requests_to_the_service_in')}</li>
                                <li>{tx('creating_multiple_free_accounts_to_circumvent')}</li>
                                <li>{tx('using_the_service_for_illegal_activities')}</li>
                            </ul>
                            <p className="mt-3">
                                {tx('violation_of_this_policy_may_result')}
                            </p>
                        </section>

                        {/* 9 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n9_third_party_services')}
                            </h2>
                            <p>
                                {tx('the_service_integrates_the_following_third')}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li><strong>Stripe</strong> — {tx('payment_processing_stripe_com_legal')}</li>
                                <li><strong>Google</strong> — {tx('oauth_authentication_policies_google_com')}</li>
                                <li><strong>OpenAI / Groq</strong> — {tx('ai_content_generation_openai_com_policies')}</li>
                                <li><strong>Vercel</strong> — {tx('hosting_and_analytics_vercel_com_legal')}</li>
                                <li><strong>Sentry</strong> — {tx('error_monitoring_sentry_io_privacy')}</li>
                            </ul>
                            <p className="mt-3">
                                {tx('viralhighlight_is_not_responsible_for_the')}
                            </p>
                        </section>

                        {/* 10 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n10_intellectual_property')}
                            </h2>
                            <p>
                                {tx('the_viralhighlight_platform_including_its_design')}
                            </p>
                        </section>

                        {/* 11 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n11_disclaimer_of_warranties')}
                            </h2>
                            <p>
                                {tx('the_service_is_provided_as_is')}
                            </p>
                        </section>

                        {/* 12 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n12_limitation_of_liability')}
                            </h2>
                            <p>
                                {tx('to_the_maximum_extent_permitted_by')}
                            </p>
                        </section>

                        {/* 13 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n13_indemnification')}
                            </h2>
                            <p>
                                {tx('you_agree_to_indemnify_defend_and')}
                            </p>
                        </section>

                        {/* 14 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n14_termination')}
                            </h2>
                            <p>
                                {tx('we_may_suspend_or_terminate_your')}
                            </p>
                        </section>

                        {/* 15 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n15_governing_law_and_dispute_resolution')}
                            </h2>
                            <p>
                                {tx('these_terms_are_governed_by_and')}
                            </p>
                            <p className="mt-3">
                                {tx('for_consumers_in_the_european_union')}
                                <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">
                                    ec.europa.eu/consumers/odr
                                </a>.
                            </p>
                        </section>

                        {/* 16 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n16_changes_to_terms')}
                            </h2>
                            <p>
                                {tx('we_may_update_these_terms_periodically')}
                            </p>
                        </section>

                        {/* 17 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {tx('n17_contact')}
                            </h2>
                            <p>
                                {tx('if_you_have_questions_about_these')}
                            </p>
                            <p className="mt-2">
                                <strong>ViralHighlight</strong><br />
                                <a href="mailto:info@viralhighlight.com" className="text-brand-600 hover:underline">info@viralhighlight.com</a>
                            </p>
                        </section>

                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
