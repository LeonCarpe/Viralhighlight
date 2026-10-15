import { setRequestLocale } from 'next-intl/server'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { Metadata } from 'next'

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return {
        title: locale === 'es' ? 'Términos de Servicio | ViralHighlight' : 'Terms of Service | ViralHighlight',
        description: locale === 'es'
            ? 'Términos y condiciones de uso de ViralHighlight, la plataforma de herramientas IA para creadores de contenido.'
            : 'Terms and conditions for using ViralHighlight, the AI tools platform for social media creators.',
    }
}

export default async function TermsPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale)
    const es = locale === 'es'

    return (
        <div className="flex min-h-screen flex-col bg-white dark:bg-slate-950">
            <Navbar />
            <main className="flex-grow">
                <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                        {es ? 'Términos de Servicio' : 'Terms of Service'}
                    </h1>
                    <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                        {es ? 'Última actualización: 30 de mayo de 2026' : 'Last updated: May 30, 2026'}
                    </p>

                    <div className="mt-10 space-y-10 text-slate-600 dark:text-slate-400 leading-relaxed">

                        {/* 1 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '1. Aceptación de los Términos' : '1. Acceptance of Terms'}
                            </h2>
                            <p>
                                {es
                                    ? 'Al acceder o usar ViralHighlight ("el Servicio"), confirmas que has leído, entendido y aceptas quedar vinculado por estos Términos de Servicio y nuestra Política de Privacidad. Si no estás de acuerdo, no uses el Servicio. El Servicio no está dirigido a menores de 16 años; al registrarte declaras tener al menos 16 años de edad.'
                                    : 'By accessing or using ViralHighlight ("the Service"), you confirm that you have read, understood, and agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree, do not use the Service. The Service is not directed at persons under 16 years of age; by registering you declare that you are at least 16 years old.'}
                            </p>
                        </section>

                        {/* 2 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '2. Descripción del Servicio' : '2. Description of Service'}
                            </h2>
                            <p>
                                {es
                                    ? 'ViralHighlight es una plataforma SaaS que ofrece herramientas de generación de contenido basadas en inteligencia artificial para creadores de contenido en redes sociales (generadores de hooks, captions, scripts, hashtags, bios y más). El Servicio se ofrece bajo un modelo freemium con los siguientes planes:'
                                    : 'ViralHighlight is a SaaS platform offering AI-powered content generation tools for social media creators (hook generators, captions, scripts, hashtags, bios, and more). The Service is offered under a freemium model with the following plans:'}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li><strong>{es ? 'Plan Gratuito:' : 'Free Plan:'}</strong> {es ? '50 créditos/mes, acceso a herramientas básicas.' : '50 credits/month, access to basic tools.'}</li>
                                <li><strong>{es ? 'Plan Pro Mensual:' : 'Pro Monthly Plan:'}</strong> {es ? '1.500 créditos/mes a €49/mes.' : '1,500 credits/month at €49/month.'}</li>
                                <li><strong>{es ? 'Plan Pro Anual:' : 'Pro Annual Plan:'}</strong> {es ? '20.000 créditos/año a €480/año (€40/mes).' : '20,000 credits/year at €480/year (€40/month).'}</li>
                            </ul>
                            <p className="mt-3">
                                {es
                                    ? 'Nos reservamos el derecho de modificar, suspender o interrumpir cualquier parte del Servicio en cualquier momento con previo aviso razonable.'
                                    : 'We reserve the right to modify, suspend, or discontinue any part of the Service at any time with reasonable prior notice.'}
                            </p>
                        </section>

                        {/* 3 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '3. Registro de Cuenta' : '3. Account Registration'}
                            </h2>
                            <p>
                                {es
                                    ? 'Para acceder a las funciones del Servicio debes crear una cuenta. Te comprometes a: (a) proporcionar información veraz, precisa y completa durante el registro; (b) mantener y actualizar dicha información; (c) mantener la confidencialidad de tu contraseña; (d) notificarnos de inmediato ante cualquier uso no autorizado de tu cuenta. Eres responsable de todas las actividades realizadas bajo tu cuenta. Está prohibido crear múltiples cuentas gratuitas para eludir los límites del plan gratuito.'
                                    : 'To access the Service features you must create an account. You agree to: (a) provide truthful, accurate, and complete information during registration; (b) maintain and update such information; (c) maintain the confidentiality of your password; (d) notify us immediately of any unauthorized use of your account. You are responsible for all activities carried out under your account. Creating multiple free accounts to circumvent the free plan limits is prohibited.'}
                            </p>
                        </section>

                        {/* 4 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '4. Créditos y Uso' : '4. Credits and Usage'}
                            </h2>
                            <p>
                                {es
                                    ? 'El Servicio funciona mediante un sistema de créditos. Cada generación de contenido con IA consume créditos según el tipo de herramienta utilizada. Los créditos:'
                                    : 'The Service operates on a credit system. Each AI content generation consumes credits according to the type of tool used. Credits:'}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{es ? 'Se asignan al inicio de cada período de facturación.' : 'Are allocated at the start of each billing period.'}</li>
                                <li>{es ? 'No se acumulan entre períodos de facturación.' : 'Do not roll over between billing periods.'}</li>
                                <li>{es ? 'Los créditos no utilizados caducan al final del período.' : 'Unused credits expire at the end of the period.'}</li>
                                <li>{es ? 'No son transferibles ni canjeables por dinero.' : 'Are non-transferable and not redeemable for cash.'}</li>
                            </ul>
                        </section>

                        {/* 5 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '5. Suscripciones y Facturación' : '5. Subscription Plans and Billing'}
                            </h2>
                            <p>
                                {es
                                    ? 'Las suscripciones Pro se facturan por adelantado de forma mensual o anual a través de Stripe, nuestro proveedor de pagos. Al suscribirte autorizas a ViralHighlight a cobrar el importe correspondiente a tu método de pago en cada período de renovación.'
                                    : 'Pro subscriptions are billed in advance on a monthly or annual basis through Stripe, our payment provider. By subscribing you authorize ViralHighlight to charge the corresponding amount to your payment method at each renewal period.'}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{es ? 'Los precios se muestran en euros (EUR) e incluyen el IVA aplicable según la legislación vigente.' : 'Prices are displayed in euros (EUR) and include applicable VAT in accordance with current regulations.'}</li>
                                <li>{es ? 'Las suscripciones se renuevan automáticamente salvo que las canceles antes del fin del período en curso.' : 'Subscriptions renew automatically unless you cancel before the end of the current period.'}</li>
                                <li>{es ? 'Los precios pueden modificarse con al menos 30 días de aviso previo por email.' : 'Prices may be modified with at least 30 days prior notice by email.'}</li>
                                <li>{es ? 'Los pagos fallidos pueden resultar en la suspensión del acceso Pro.' : 'Failed payments may result in suspension of Pro access.'}</li>
                            </ul>
                        </section>

                        {/* 6 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '6. Cancelación y Reembolsos' : '6. Cancellation and Refunds'}
                            </h2>
                            <p>
                                {es
                                    ? 'Puedes cancelar tu suscripción en cualquier momento desde la configuración de tu cuenta o contactando a info@viralhighlight.com. La cancelación surte efecto al final del período de facturación en curso; seguirás teniendo acceso Pro hasta esa fecha.'
                                    : 'You may cancel your subscription at any time from your account settings or by contacting info@viralhighlight.com. Cancellation takes effect at the end of the current billing period; you will retain Pro access until that date.'}
                            </p>
                            <p className="mt-3">
                                <strong>{es ? 'Política de reembolso:' : 'Refund policy:'}</strong>{' '}
                                {es
                                    ? 'Ofrecemos reembolso completo dentro de los 14 días naturales siguientes a la primera suscripción o a una renovación, siempre que no hayas consumido más del 10% de los créditos asignados en ese período. Las solicitudes fuera de este plazo no serán elegibles para reembolso. Para solicitar un reembolso, contacta a info@viralhighlight.com indicando tu email de registro y el motivo.'
                                    : 'We offer a full refund within 14 calendar days of the first subscription or a renewal, provided you have not consumed more than 10% of the credits allocated in that period. Requests outside this window are not eligible for a refund. To request a refund, contact info@viralhighlight.com with your registration email and reason.'}
                            </p>
                            <p className="mt-3">
                                {es
                                    ? 'Los reembolsos no se aplican a períodos de facturación parciales ni a créditos adicionales comprados fuera de la suscripción.'
                                    : 'Refunds do not apply to partial billing periods or to additional credits purchased outside of the subscription.'}
                            </p>
                        </section>

                        {/* 7 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '7. Contenido Generado por IA' : '7. AI-Generated Content'}
                            </h2>
                            <p>
                                {es
                                    ? 'El contenido generado por nuestras herramientas de IA se proporciona "tal cual" sin garantías de exactitud, originalidad, adecuación para un fin determinado ni ausencia de infracción de derechos de terceros. El usuario es el único responsable de revisar, editar y verificar el contenido antes de publicarlo.'
                                    : 'Content generated by our AI tools is provided "as is" without warranties of accuracy, originality, fitness for a particular purpose, or non-infringement of third-party rights. The user is solely responsible for reviewing, editing, and verifying the content before publishing it.'}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{es ? 'ViralHighlight no reclama propiedad sobre el contenido que generas.' : 'ViralHighlight does not claim ownership of the content you generate.'}</li>
                                <li>{es ? 'Los prompts e inputs que envíes son procesados por APIs de terceros (OpenAI, Groq) sujetas a sus propias políticas.' : 'The prompts and inputs you submit are processed by third-party APIs (OpenAI, Groq) subject to their own policies.'}</li>
                                <li>{es ? 'No utilices el Servicio para generar contenido ilegal, difamatorio, fraudulento, o que infrinja derechos de autor.' : 'Do not use the Service to generate illegal, defamatory, fraudulent, or copyright-infringing content.'}</li>
                            </ul>
                        </section>

                        {/* 8 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '8. Política de Uso Aceptable' : '8. Acceptable Use Policy'}
                            </h2>
                            <p>{es ? 'Está estrictamente prohibido:' : 'The following are strictly prohibited:'}</p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{es ? 'Usar el Servicio para generar spam masivo, phishing, desinformación o contenido que viole los derechos de terceros.' : 'Using the Service to generate mass spam, phishing, disinformation, or content that violates third-party rights.'}</li>
                                <li>{es ? 'Intentar hacer ingeniería inversa, descompilar o desensamblar cualquier parte de la plataforma.' : 'Attempting to reverse-engineer, decompile, or disassemble any part of the platform.'}</li>
                                <li>{es ? 'Revender, sublicenciar o distribuir el Servicio o los contenidos generados con fines comerciales sin autorización expresa.' : 'Reselling, sublicensing, or distributing the Service or generated content for commercial purposes without express authorization.'}</li>
                                <li>{es ? 'Automatizar solicitudes al Servicio de forma que supere los límites de créditos o sobrecargue la infraestructura.' : 'Automating requests to the Service in a manner that exceeds credit limits or overloads the infrastructure.'}</li>
                                <li>{es ? 'Crear múltiples cuentas gratuitas para eludir los límites del plan gratuito.' : 'Creating multiple free accounts to circumvent the free plan limits.'}</li>
                                <li>{es ? 'Usar el Servicio para actividades ilegales o que puedan causar daño a terceros.' : 'Using the Service for illegal activities or activities that may cause harm to third parties.'}</li>
                            </ul>
                            <p className="mt-3">
                                {es
                                    ? 'La violación de esta política puede resultar en la suspensión o terminación inmediata de tu cuenta sin reembolso.'
                                    : 'Violation of this policy may result in the immediate suspension or termination of your account without refund.'}
                            </p>
                        </section>

                        {/* 9 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '9. Servicios de Terceros' : '9. Third-Party Services'}
                            </h2>
                            <p>
                                {es
                                    ? 'El Servicio integra los siguientes proveedores externos, cuyos términos y políticas de privacidad se aplican de forma independiente a los presentes:'
                                    : 'The Service integrates the following third-party providers, whose terms and privacy policies apply independently from these:'}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li><strong>Stripe</strong> — {es ? 'procesamiento de pagos (stripe.com/legal)' : 'payment processing (stripe.com/legal)'}</li>
                                <li><strong>Google</strong> — {es ? 'autenticación OAuth (policies.google.com)' : 'OAuth authentication (policies.google.com)'}</li>
                                <li><strong>OpenAI / Groq</strong> — {es ? 'generación de contenido IA (openai.com/policies, groq.com/privacy)' : 'AI content generation (openai.com/policies, groq.com/privacy)'}</li>
                                <li><strong>Vercel</strong> — {es ? 'hosting y analytics (vercel.com/legal)' : 'hosting and analytics (vercel.com/legal)'}</li>
                                <li><strong>Sentry</strong> — {es ? 'monitorización de errores (sentry.io/privacy)' : 'error monitoring (sentry.io/privacy)'}</li>
                            </ul>
                            <p className="mt-3">
                                {es
                                    ? 'ViralHighlight no se hace responsable de los servicios, contenidos ni prácticas de privacidad de estos terceros.'
                                    : 'ViralHighlight is not responsible for the services, content, or privacy practices of these third parties.'}
                            </p>
                        </section>

                        {/* 10 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '10. Propiedad Intelectual' : '10. Intellectual Property'}
                            </h2>
                            <p>
                                {es
                                    ? 'La plataforma ViralHighlight, incluyendo su diseño, código fuente, marca, logotipos y materiales originales, son propiedad de sus titulares y están protegidos por la legislación de propiedad intelectual aplicable. Los modelos de IA utilizados son propiedad de sus respectivos proveedores (OpenAI, Groq). El contenido que generes usando el Servicio es tuyo; no reclamamos ningún derecho sobre él.'
                                    : 'The ViralHighlight platform, including its design, source code, brand, logos, and original materials, is the property of its owners and protected by applicable intellectual property law. The AI models used are the property of their respective providers (OpenAI, Groq). The content you generate using the Service is yours; we claim no rights over it.'}
                            </p>
                        </section>

                        {/* 11 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '11. Exclusión de Garantías' : '11. Disclaimer of Warranties'}
                            </h2>
                            <p>
                                {es
                                    ? 'EL SERVICIO SE OFRECE "TAL CUAL" Y "SEGÚN DISPONIBILIDAD", SIN GARANTÍAS DE NINGÚN TIPO, EXPRESAS O IMPLÍCITAS. NO GARANTIZAMOS QUE EL SERVICIO SEA ININTERRUMPIDO, LIBRE DE ERRORES O QUE EL CONTENIDO GENERADO SEA EXACTO, ORIGINAL O LIBRE DE INFRACCIONES. EN LA MEDIDA MÁXIMA PERMITIDA POR LA LEY APLICABLE, RENUNCIAMOS A TODAS LAS GARANTÍAS IMPLÍCITAS DE COMERCIABILIDAD, IDONEIDAD PARA UN FIN PARTICULAR Y NO INFRACCIÓN.'
                                    : 'THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE", WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR THAT GENERATED CONTENT WILL BE ACCURATE, ORIGINAL, OR NON-INFRINGING. TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, WE DISCLAIM ALL IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.'}
                            </p>
                        </section>

                        {/* 12 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '12. Limitación de Responsabilidad' : '12. Limitation of Liability'}
                            </h2>
                            <p>
                                {es
                                    ? 'EN LA MÁXIMA MEDIDA PERMITIDA POR LA LEY, VIRALHIGHLIGHT NO SERÁ RESPONSABLE DE DAÑOS INDIRECTOS, INCIDENTALES, ESPECIALES, CONSECUENTES O PUNITIVOS, NI DE PÉRDIDA DE BENEFICIOS, DATOS O FONDO DE COMERCIO, AUNQUE HAYA SIDO ADVERTIDA DE LA POSIBILIDAD DE TALES DAÑOS. LA RESPONSABILIDAD TOTAL ACUMULADA DE VIRALHIGHLIGHT NO SUPERARÁ EL IMPORTE TOTAL PAGADO POR EL USUARIO EN LOS 12 MESES ANTERIORES AL EVENTO QUE DIO LUGAR A LA RECLAMACIÓN, O 50 EUROS SI NO SE HA REALIZADO NINGÚN PAGO.'
                                    : 'TO THE MAXIMUM EXTENT PERMITTED BY LAW, VIRALHIGHLIGHT SHALL NOT BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR LOSS OF PROFITS, DATA, OR GOODWILL, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. VIRALHIGHLIGHT\'S TOTAL CUMULATIVE LIABILITY SHALL NOT EXCEED THE TOTAL AMOUNT PAID BY THE USER IN THE 12 MONTHS PRIOR TO THE EVENT GIVING RISE TO THE CLAIM, OR €50 IF NO PAYMENT HAS BEEN MADE.'}
                            </p>
                        </section>

                        {/* 13 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '13. Indemnización' : '13. Indemnification'}
                            </h2>
                            <p>
                                {es
                                    ? 'Aceptas indemnizar, defender y mantener indemne a ViralHighlight y sus empleados, directivos y agentes frente a cualquier reclamación, daño, pérdida, responsabilidad, coste y gasto (incluidos honorarios legales razonables) derivados de: (a) tu uso del Servicio; (b) el contenido que publiques usando el Servicio; (c) la violación de estos Términos; o (d) la infracción de los derechos de terceros.'
                                    : 'You agree to indemnify, defend, and hold harmless ViralHighlight and its employees, officers, and agents from and against any claims, damages, losses, liabilities, costs, and expenses (including reasonable legal fees) arising from: (a) your use of the Service; (b) content you publish using the Service; (c) violation of these Terms; or (d) infringement of third-party rights.'}
                            </p>
                        </section>

                        {/* 14 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '14. Terminación' : '14. Termination'}
                            </h2>
                            <p>
                                {es
                                    ? 'Podemos suspender o terminar tu acceso al Servicio de forma inmediata, sin previo aviso, si violas estos Términos o por cualquier otra razón justificada. El usuario puede cerrar su cuenta en cualquier momento desde la configuración de su perfil o contactando a info@viralhighlight.com. Tras la terminación, los datos se conservan y eliminan conforme a nuestra Política de Privacidad. Las disposiciones que por su naturaleza deban sobrevivir a la terminación (limitación de responsabilidad, indemnización, ley aplicable) seguirán en vigor.'
                                    : 'We may suspend or terminate your access to the Service immediately, without prior notice, if you violate these Terms or for any other justified reason. Users may close their account at any time from their profile settings or by contacting info@viralhighlight.com. After termination, data is retained and deleted in accordance with our Privacy Policy. Provisions that by their nature should survive termination (limitation of liability, indemnification, governing law) shall remain in force.'}
                            </p>
                        </section>

                        {/* 15 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '15. Ley Aplicable y Resolución de Disputas' : '15. Governing Law and Dispute Resolution'}
                            </h2>
                            <p>
                                {es
                                    ? 'Estos Términos se rigen e interpretan conforme a la ley española y la legislación de la Unión Europea. Cualquier disputa que no pueda resolverse amistosamente se someterá a la jurisdicción exclusiva de los tribunales competentes de España.'
                                    : 'These Terms are governed by and construed in accordance with Spanish law and European Union legislation. Any dispute that cannot be resolved amicably shall be submitted to the exclusive jurisdiction of the competent courts of Spain.'}
                            </p>
                            <p className="mt-3">
                                {es
                                    ? 'Para consumidores de la Unión Europea, la Plataforma de Resolución de Disputas en Línea de la UE está disponible en: '
                                    : 'For consumers in the European Union, the EU Online Dispute Resolution Platform is available at: '}
                                <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">
                                    ec.europa.eu/consumers/odr
                                </a>.
                            </p>
                        </section>

                        {/* 16 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '16. Cambios en los Términos' : '16. Changes to Terms'}
                            </h2>
                            <p>
                                {es
                                    ? 'Podemos actualizar estos Términos periódicamente. Notificaremos los cambios materiales por email con al menos 30 días de antelación a la fecha de entrada en vigor. El uso continuado del Servicio tras esa fecha constituye la aceptación de los nuevos términos. Si no estás de acuerdo con los cambios, debes cancelar tu suscripción y dejar de usar el Servicio antes de la fecha de entrada en vigor.'
                                    : 'We may update these Terms periodically. We will notify you of material changes by email at least 30 days before the effective date. Continued use of the Service after that date constitutes acceptance of the new terms. If you do not agree with the changes, you must cancel your subscription and stop using the Service before the effective date.'}
                            </p>
                        </section>

                        {/* 17 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '17. Contacto' : '17. Contact'}
                            </h2>
                            <p>
                                {es
                                    ? 'Si tienes preguntas sobre estos Términos de Servicio, contacta con nosotros en:'
                                    : 'If you have questions about these Terms of Service, contact us at:'}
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
