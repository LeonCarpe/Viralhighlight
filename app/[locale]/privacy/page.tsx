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
        title: locale === 'es' ? 'Política de Privacidad | ViralHighlight' : 'Privacy Policy | ViralHighlight',
        description: locale === 'es'
            ? 'Cómo ViralHighlight recopila, usa y protege tus datos personales. Cumplimiento GDPR y CCPA.'
            : 'How ViralHighlight collects, uses, and protects your personal data. GDPR and CCPA compliant.',
    }
}

export default async function PrivacyPage(props: { params: Promise<{ locale: string }> }) {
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
                        {es ? 'Política de Privacidad' : 'Privacy Policy'}
                    </h1>
                    <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                        {es ? 'Última actualización: 30 de mayo de 2026' : 'Last updated: May 30, 2026'}
                    </p>
                    <p className="mt-4 text-slate-600 dark:text-slate-400 leading-relaxed">
                        {es
                            ? 'Esta Política de Privacidad describe cómo ViralHighlight ("nosotros", "nuestro") recopila, usa, almacena y comparte tu información personal cuando usas nuestra plataforma. Cumplimos con el Reglamento General de Protección de Datos (RGPD/GDPR) de la UE y la California Consumer Privacy Act (CCPA).'
                            : 'This Privacy Policy describes how ViralHighlight ("we", "our") collects, uses, stores, and shares your personal information when you use our platform. We comply with the EU General Data Protection Regulation (GDPR) and the California Consumer Privacy Act (CCPA).'}
                    </p>

                    <div className="mt-10 space-y-10 text-slate-600 dark:text-slate-400 leading-relaxed">

                        {/* 1 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '1. Responsable del Tratamiento' : '1. Data Controller'}
                            </h2>
                            <p>
                                {es
                                    ? 'El responsable del tratamiento de tus datos personales en el sentido del RGPD es ViralHighlight. Para cualquier consulta relacionada con privacidad o para ejercer tus derechos, contacta con nosotros en:'
                                    : 'The data controller responsible for your personal data within the meaning of the GDPR is ViralHighlight. For any privacy-related queries or to exercise your rights, contact us at:'}
                            </p>
                            <p className="mt-2">
                                <strong>ViralHighlight</strong><br />
                                <a href="mailto:info@viralhighlight.com" className="text-brand-600 hover:underline">info@viralhighlight.com</a>
                            </p>
                        </section>

                        {/* 2 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '2. Datos que Recopilamos' : '2. Data We Collect'}
                            </h2>
                            <p className="font-semibold text-slate-700 dark:text-slate-300 mt-3">
                                {es ? 'Datos de cuenta:' : 'Account data:'}
                            </p>
                            <ul className="mt-1 space-y-1 list-disc list-inside">
                                <li>{es ? 'Dirección de email' : 'Email address'}</li>
                                <li>{es ? 'Nombre de usuario' : 'Username'}</li>
                                <li>{es ? 'Contraseña (almacenada como hash bcrypt — nunca en texto plano)' : 'Password (stored as bcrypt hash — never in plain text)'}</li>
                                <li>{es ? 'URL de avatar (solo para cuentas OAuth con Google)' : 'Avatar URL (only for Google OAuth accounts)'}</li>
                            </ul>
                            <p className="font-semibold text-slate-700 dark:text-slate-300 mt-4">
                                {es ? 'Datos de facturación:' : 'Billing data:'}
                            </p>
                            <ul className="mt-1 space-y-1 list-disc list-inside">
                                <li>{es ? 'Identificador de cliente Stripe (Stripe Customer ID)' : 'Stripe Customer ID'}</li>
                                <li>{es ? 'Plan de suscripción (free/pro)' : 'Subscription plan (free/pro)'}</li>
                                <li>{es ? 'Créditos restantes y consumidos' : 'Remaining and consumed credits'}</li>
                                <li className="font-medium text-slate-700 dark:text-slate-300">{es ? 'Nota: los datos de tarjeta de crédito son gestionados exclusivamente por Stripe. ViralHighlight nunca almacena datos de pago.' : 'Note: credit card data is managed exclusively by Stripe. ViralHighlight never stores payment card data.'}</li>
                            </ul>
                            <p className="font-semibold text-slate-700 dark:text-slate-300 mt-4">
                                {es ? 'Datos de uso:' : 'Usage data:'}
                            </p>
                            <ul className="mt-1 space-y-1 list-disc list-inside">
                                <li>{es ? 'Historial de generaciones de IA (herramienta usada, inputs, outputs)' : 'AI generation history (tool used, inputs, outputs)'}</li>
                                <li>{es ? 'Valoraciones de resultados (👍/👎)' : 'Result ratings (👍/👎)'}</li>
                                <li>{es ? 'Contador de logins y fecha del último acceso' : 'Login count and last access date'}</li>
                                <li>{es ? 'Respuestas a encuestas de satisfacción (si las completas)' : 'Satisfaction survey responses (if you complete them)'}</li>
                            </ul>
                            <p className="font-semibold text-slate-700 dark:text-slate-300 mt-4">
                                {es ? 'Datos técnicos:' : 'Technical data:'}
                            </p>
                            <ul className="mt-1 space-y-1 list-disc list-inside">
                                <li>{es ? 'Dirección IP y tipo de navegador (logs de acceso)' : 'IP address and browser type (access logs)'}</li>
                                <li>{es ? 'Datos de sesión (token JWT httpOnly, expira en 30 días)' : 'Session data (httpOnly JWT token, expires in 30 days)'}</li>
                                <li>{es ? 'Logs de errores técnicos (via Sentry)' : 'Technical error logs (via Sentry)'}</li>
                            </ul>
                            <p className="font-semibold text-slate-700 dark:text-slate-300 mt-4">
                                {es ? 'Datos analíticos:' : 'Analytics data:'}
                            </p>
                            <ul className="mt-1 space-y-1 list-disc list-inside">
                                <li>{es ? 'Páginas visitadas e interacciones (Vercel Analytics — sin cookies de terceros, datos agregados y anónimos)' : 'Pages visited and interactions (Vercel Analytics — no third-party cookies, aggregated and anonymous data)'}</li>
                            </ul>
                        </section>

                        {/* 3 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '3. Cómo Usamos tus Datos' : '3. How We Use Your Data'}
                            </h2>
                            <ul className="space-y-1 list-disc list-inside">
                                <li>{es ? 'Proporcionar, operar y mantener el Servicio' : 'Provide, operate, and maintain the Service'}</li>
                                <li>{es ? 'Gestionar tu cuenta y autenticación' : 'Manage your account and authentication'}</li>
                                <li>{es ? 'Procesar pagos y gestionar suscripciones a través de Stripe' : 'Process payments and manage subscriptions through Stripe'}</li>
                                <li>{es ? 'Personalizar las generaciones de IA con ejemplos que tú mismo has valorado positivamente (few-shot learning)' : 'Personalize AI generations with examples you have rated positively (few-shot learning)'}</li>
                                <li>{es ? 'Enviar emails transaccionales (bienvenida, confirmación de pago, avisos de créditos bajos, cambios de términos)' : 'Send transactional emails (welcome, payment confirmation, low credit alerts, terms changes)'}</li>
                                <li>{es ? 'Detectar, prevenir e investigar fraude y usos abusivos' : 'Detect, prevent, and investigate fraud and abusive use'}</li>
                                <li>{es ? 'Monitorizar errores técnicos y mejorar la estabilidad de la plataforma' : 'Monitor technical errors and improve platform stability'}</li>
                                <li>{es ? 'Analítica de uso agregada y anónima para mejorar el Servicio' : 'Aggregated and anonymous usage analytics to improve the Service'}</li>
                                <li>{es ? 'Cumplir con obligaciones legales y fiscales' : 'Comply with legal and tax obligations'}</li>
                            </ul>
                        </section>

                        {/* 4 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '4. Base Legal del Tratamiento (RGPD)' : '4. Legal Basis for Processing (GDPR)'}
                            </h2>
                            <ul className="space-y-2 list-disc list-inside">
                                <li>
                                    <strong>{es ? 'Ejecución del contrato (Art. 6.1.b RGPD):' : 'Performance of a contract (Art. 6.1.b GDPR):'}</strong>{' '}
                                    {es ? 'gestión de cuenta, créditos, facturación y generaciones de IA.' : 'account management, credits, billing, and AI generations.'}
                                </li>
                                <li>
                                    <strong>{es ? 'Interés legítimo (Art. 6.1.f RGPD):' : 'Legitimate interests (Art. 6.1.f GDPR):'}</strong>{' '}
                                    {es ? 'seguridad de la plataforma, prevención de fraude, mejora del servicio y analítica anónima.' : 'platform security, fraud prevention, service improvement, and anonymous analytics.'}
                                </li>
                                <li>
                                    <strong>{es ? 'Obligación legal (Art. 6.1.c RGPD):' : 'Legal obligation (Art. 6.1.c GDPR):'}</strong>{' '}
                                    {es ? 'registros contables y cumplimiento fiscal (obligación de conservación 7 años según la legislación fiscal española).' : 'accounting records and tax compliance (7-year retention obligation under Spanish tax law).'}
                                </li>
                            </ul>
                        </section>

                        {/* 5 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '5. Compartición de Datos con Terceros' : '5. Data Sharing with Third Parties'}
                            </h2>
                            <p className="mb-3">
                                {es
                                    ? 'No vendemos, arrendamos ni cedemos tus datos personales a terceros con fines publicitarios. Compartimos datos únicamente con los siguientes proveedores de servicio, en la medida necesaria para que presten sus servicios:'
                                    : 'We do not sell, rent, or transfer your personal data to third parties for advertising purposes. We share data only with the following service providers, to the extent necessary for them to provide their services:'}
                            </p>
                            <div className="space-y-3">
                                <div>
                                    <strong>Stripe</strong> — {es ? 'procesamiento de pagos. Recibe email y datos de facturación necesarios para la transacción.' : 'payment processing. Receives email and billing data necessary for the transaction.'}{' '}
                                    <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">stripe.com/privacy</a>
                                </div>
                                <div>
                                    <strong>Google</strong> — {es ? 'autenticación OAuth (opcional). Si eliges "Sign in with Google", recibe tu nombre y email para crear la sesión.' : 'OAuth authentication (optional). If you choose "Sign in with Google", receives your name and email to create the session.'}{' '}
                                    <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">policies.google.com/privacy</a>
                                </div>
                                <div>
                                    <strong>OpenAI / Groq</strong> — {es ? 'generación de contenido IA. Los inputs y prompts que envías son procesados por estas APIs. Según sus políticas empresariales (API), no se utilizan para entrenar modelos.' : 'AI content generation. The inputs and prompts you submit are processed by these APIs. Per their business policies (API), they are not used to train models.'}{' '}
                                    <a href="https://openai.com/policies/api-data-usage-policies" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">openai.com/policies</a>
                                </div>
                                <div>
                                    <strong>Vercel</strong> — {es ? 'hosting, CDN y analytics sin cookies. Los analytics son privacy-first, sin fingerprinting personal y con datos agregados.' : 'hosting, CDN, and cookie-free analytics. Analytics are privacy-first, without personal fingerprinting, using aggregated data.'}{' '}
                                    <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">vercel.com/legal/privacy-policy</a>
                                </div>
                                <div>
                                    <strong>Sentry</strong> — {es ? 'monitorización de errores. Recibe stack traces y datos técnicos (sin datos personales sensibles de forma deliberada).' : 'error monitoring. Receives stack traces and technical data (without deliberately including sensitive personal data).'}{' '}
                                    <a href="https://sentry.io/privacy/" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">sentry.io/privacy</a>
                                </div>
                                <div>
                                    <strong>Neon</strong> — {es ? 'base de datos PostgreSQL serverless donde se almacenan todos los datos de usuario.' : 'serverless PostgreSQL database where all user data is stored.'}{' '}
                                    <a href="https://neon.tech/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline text-sm">neon.tech/privacy-policy</a>
                                </div>
                            </div>
                            <p className="mt-3">
                                {es
                                    ? 'También podemos divulgar datos si así lo requiere la ley, una orden judicial o una autoridad regulatoria competente.'
                                    : 'We may also disclose data if required by law, court order, or competent regulatory authority.'}
                            </p>
                        </section>

                        {/* 6 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '6. Retención de Datos' : '6. Data Retention'}
                            </h2>
                            <ul className="space-y-1 list-disc list-inside">
                                <li><strong>{es ? 'Datos de cuenta:' : 'Account data:'}</strong> {es ? 'durante la vigencia de la cuenta + 90 días tras su eliminación.' : 'for the duration of the account + 90 days after deletion.'}</li>
                                <li><strong>{es ? 'Historial de generaciones:' : 'Generation history:'}</strong> {es ? '24 meses.' : '24 months.'}</li>
                                <li><strong>{es ? 'Logs de errores (Sentry):' : 'Error logs (Sentry):'}</strong> {es ? '30 días.' : '30 days.'}</li>
                                <li><strong>{es ? 'Registros contables:' : 'Accounting records:'}</strong> {es ? '7 años (obligación fiscal española).' : '7 years (Spanish tax obligation).'}</li>
                                <li><strong>{es ? 'Datos de sesión (JWT):' : 'Session data (JWT):'}</strong> {es ? '30 días de expiración.' : '30-day expiration.'}</li>
                            </ul>
                            <p className="mt-3">
                                {es
                                    ? 'Tras los períodos de retención, los datos se eliminan o anonimizan de forma segura.'
                                    : 'After the retention periods, data is securely deleted or anonymized.'}
                            </p>
                        </section>

                        {/* 7 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '7. Tus Derechos (RGPD)' : '7. Your Rights (GDPR)'}
                            </h2>
                            <p className="mb-3">
                                {es
                                    ? 'Si resides en el Espacio Económico Europeo (EEE) o en España, tienes los siguientes derechos sobre tus datos personales:'
                                    : 'If you reside in the European Economic Area (EEA) or Spain, you have the following rights regarding your personal data:'}
                            </p>
                            <ul className="space-y-2 list-disc list-inside">
                                <li><strong>{es ? 'Acceso (Art. 15):' : 'Access (Art. 15):'}</strong> {es ? 'solicitar una copia de los datos que tenemos sobre ti.' : 'request a copy of the data we hold about you.'}</li>
                                <li><strong>{es ? 'Rectificación (Art. 16):' : 'Rectification (Art. 16):'}</strong> {es ? 'corregir datos inexactos o incompletos.' : 'correct inaccurate or incomplete data.'}</li>
                                <li><strong>{es ? 'Supresión / "Derecho al olvido" (Art. 17):' : 'Erasure / "Right to be forgotten" (Art. 17):'}</strong> {es ? 'eliminar tu cuenta y datos desde la configuración de perfil o solicitándolo por email.' : 'delete your account and data from profile settings or by requesting it by email.'}</li>
                                <li><strong>{es ? 'Portabilidad (Art. 20):' : 'Portability (Art. 20):'}</strong> {es ? 'recibir tus datos en un formato estructurado y legible por máquina (JSON/CSV).' : 'receive your data in a structured, machine-readable format (JSON/CSV).'}</li>
                                <li><strong>{es ? 'Limitación del tratamiento (Art. 18):' : 'Restriction of processing (Art. 18):'}</strong> {es ? 'solicitar la restricción del tratamiento mientras se resuelve una disputa.' : 'request restriction of processing while a dispute is being resolved.'}</li>
                                <li><strong>{es ? 'Oposición (Art. 21):' : 'Objection (Art. 21):'}</strong> {es ? 'oponerte al tratamiento basado en nuestro interés legítimo.' : 'object to processing based on our legitimate interests.'}</li>
                                <li><strong>{es ? 'Retirar el consentimiento:' : 'Withdraw consent:'}</strong> {es ? 'en cualquier momento, sin afectar a la licitud del tratamiento previo.' : 'at any time, without affecting the lawfulness of prior processing.'}</li>
                            </ul>
                            <p className="mt-4">
                                {es
                                    ? 'Para ejercer cualquiera de estos derechos, contacta con nosotros en '
                                    : 'To exercise any of these rights, contact us at '}
                                <a href="mailto:info@viralhighlight.com" className="text-brand-600 hover:underline">info@viralhighlight.com</a>.
                                {' '}{es ? 'Responderemos en un plazo máximo de 30 días.' : 'We will respond within a maximum of 30 days.'}
                            </p>
                            <p className="mt-3">
                                {es
                                    ? 'También tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD): '
                                    : 'You also have the right to lodge a complaint with the Spanish Data Protection Agency (AEPD): '}
                                <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">aepd.es</a>.
                            </p>
                        </section>

                        {/* 8 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '8. Derechos CCPA (Residentes en California)' : '8. CCPA Rights (California Residents)'}
                            </h2>
                            <p className="mb-3">
                                {es
                                    ? 'Si resides en California (EE.UU.), la California Consumer Privacy Act (CCPA) te otorga los siguientes derechos adicionales:'
                                    : 'If you reside in California (USA), the California Consumer Privacy Act (CCPA) grants you the following additional rights:'}
                            </p>
                            <ul className="space-y-1 list-disc list-inside">
                                <li>{es ? 'Derecho a saber qué datos personales se recopilan, usan, divulgan o venden.' : 'Right to know what personal data is collected, used, disclosed, or sold.'}</li>
                                <li>{es ? 'Derecho a solicitar la eliminación de tus datos personales.' : 'Right to request deletion of your personal data.'}</li>
                                <li>{es ? 'Derecho a la no discriminación por ejercer tus derechos CCPA.' : 'Right to non-discrimination for exercising your CCPA rights.'}</li>
                            </ul>
                            <p className="mt-3">
                                {es
                                    ? 'ViralHighlight no vende datos personales; por lo tanto, el derecho de opt-out de venta no aplica. Para ejercer tus derechos, contacta: '
                                    : 'ViralHighlight does not sell personal data; therefore, the right to opt-out of sale does not apply. To exercise your rights, contact: '}
                                <a href="mailto:info@viralhighlight.com" className="text-brand-600 hover:underline">info@viralhighlight.com</a>.
                            </p>
                        </section>

                        {/* 9 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '9. Cookies y Tecnologías de Seguimiento' : '9. Cookies and Tracking Technologies'}
                            </h2>
                            <ul className="space-y-3">
                                <li>
                                    <strong>{es ? 'Cookies esenciales (sesión):' : 'Essential cookies (session):'}</strong>{' '}
                                    {es
                                        ? 'Usamos una cookie httpOnly para gestionar la sesión de usuario (NextAuth.js JWT). Esta cookie es estrictamente necesaria para el funcionamiento del login y no requiere consentimiento.'
                                        : 'We use an httpOnly cookie to manage the user session (NextAuth.js JWT). This cookie is strictly necessary for login functionality and does not require consent.'}
                                </li>
                                <li>
                                    <strong>{es ? 'Analytics (Vercel Web Analytics):' : 'Analytics (Vercel Web Analytics):'}</strong>{' '}
                                    {es
                                        ? 'Usamos Vercel Analytics, una solución de analytics privacy-first que no utiliza cookies de terceros ni realiza fingerprinting personal. Los datos son agregados y anónimos.'
                                        : 'We use Vercel Analytics, a privacy-first analytics solution that does not use third-party cookies or perform personal fingerprinting. Data is aggregated and anonymous.'}
                                </li>
                                <li>
                                    <strong>{es ? 'Google AdSense (potencial):' : 'Google AdSense (potential):'}</strong>{' '}
                                    {es
                                        ? 'El sitio puede cargar el script de Google AdSense, que podría colocar cookies publicitarias. Consulta la política de privacidad de Google para más información.'
                                        : 'The site may load the Google AdSense script, which could place advertising cookies. See Google\'s privacy policy for more information.'}
                                </li>
                            </ul>
                            <p className="mt-3">
                                {es
                                    ? 'No utilizamos píxeles de seguimiento, tecnologías de retargeting ni cookies publicitarias de terceros propias.'
                                    : 'We do not use tracking pixels, retargeting technologies, or our own third-party advertising cookies.'}
                            </p>
                        </section>

                        {/* 10 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '10. Seguridad de los Datos' : '10. Data Security'}
                            </h2>
                            <p>{es ? 'Implementamos medidas técnicas y organizativas apropiadas para proteger tus datos personales:' : 'We implement appropriate technical and organizational measures to protect your personal data:'}</p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{es ? 'Contraseñas almacenadas con hash bcrypt (factor de coste ≥ 12)' : 'Passwords stored with bcrypt hash (cost factor ≥ 12)'}</li>
                                <li>{es ? 'Sesiones gestionadas con JWT firmados con clave secreta de servidor' : 'Sessions managed with JWTs signed with server-side secret key'}</li>
                                <li>{es ? 'Todas las comunicaciones cifradas con TLS/HTTPS' : 'All communications encrypted with TLS/HTTPS'}</li>
                                <li>{es ? 'Base de datos Neon con acceso restringido por connection string cifrada' : 'Neon database with access restricted by encrypted connection string'}</li>
                                <li>{es ? 'Revisiones periódicas de seguridad y actualización de dependencias' : 'Periodic security reviews and dependency updates'}</li>
                            </ul>
                            <p className="mt-3">
                                {es
                                    ? 'Ningún sistema es 100% seguro. En caso de brecha de seguridad que afecte a tus datos, te notificaremos conforme a los plazos establecidos por el RGPD (máximo 72 horas a la autoridad competente, sin demora indebida a los afectados).'
                                    : 'No system is 100% secure. In the event of a security breach affecting your data, we will notify you in accordance with the timeframes established by the GDPR (maximum 72 hours to the competent authority, without undue delay to those affected).'}
                            </p>
                        </section>

                        {/* 11 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '11. Transferencias Internacionales de Datos' : '11. International Data Transfers'}
                            </h2>
                            <p>
                                {es
                                    ? 'Algunos de nuestros proveedores (Stripe, Google, OpenAI, Groq, Vercel, Sentry) procesan datos en servidores ubicados en Estados Unidos u otras jurisdicciones fuera del Espacio Económico Europeo. Estas transferencias están amparadas por:'
                                    : 'Some of our providers (Stripe, Google, OpenAI, Groq, Vercel, Sentry) process data on servers located in the United States or other jurisdictions outside the European Economic Area. These transfers are covered by:'}
                            </p>
                            <ul className="mt-3 space-y-1 list-disc list-inside">
                                <li>{es ? 'Cláusulas Contractuales Tipo (CCT) aprobadas por la Comisión Europea (para transferencias UE→EE.UU.)' : 'Standard Contractual Clauses (SCCs) approved by the European Commission (for EU→US transfers)'}</li>
                                <li>{es ? 'El Marco UE-EE.UU. de Privacidad de Datos (EU-U.S. Data Privacy Framework), donde el proveedor esté certificado' : 'The EU-U.S. Data Privacy Framework, where the provider is certified'}</li>
                            </ul>
                        </section>

                        {/* 12 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '12. Privacidad de Menores' : '12. Children\'s Privacy'}
                            </h2>
                            <p>
                                {es
                                    ? 'El Servicio no está dirigido a menores de 16 años. No recopilamos intencionalmente datos personales de menores de 16 años. Si tienes conocimiento de que un menor ha creado una cuenta o proporcionado datos personales, contacta con nosotros en info@viralhighlight.com y eliminaremos esa información de forma inmediata.'
                                    : 'The Service is not directed at persons under 16 years of age. We do not intentionally collect personal data from persons under 16. If you become aware that a minor has created an account or provided personal data, contact us at info@viralhighlight.com and we will delete that information immediately.'}
                            </p>
                        </section>

                        {/* 13 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '13. Cambios en esta Política' : '13. Changes to This Policy'}
                            </h2>
                            <p>
                                {es
                                    ? 'Podemos actualizar esta Política de Privacidad periódicamente. Notificaremos los cambios materiales por email antes de su entrada en vigor. La fecha "Última actualización" en la parte superior refleja la versión vigente. El uso continuado del Servicio tras la notificación de cambios constituye la aceptación de la nueva política.'
                                    : 'We may update this Privacy Policy periodically. We will notify you of material changes by email before they take effect. The "Last updated" date at the top reflects the current version. Continued use of the Service after notification of changes constitutes acceptance of the new policy.'}
                            </p>
                        </section>

                        {/* 14 */}
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                                {es ? '14. Contacto y Delegado de Protección de Datos' : '14. Contact and Data Protection'}
                            </h2>
                            <p>
                                {es
                                    ? 'Para cualquier consulta sobre esta Política de Privacidad, para ejercer tus derechos, o para reportar una incidencia de privacidad, contacta con nosotros:'
                                    : 'For any questions about this Privacy Policy, to exercise your rights, or to report a privacy incident, contact us:'}
                            </p>
                            <p className="mt-3">
                                <strong>ViralHighlight</strong><br />
                                {es ? 'Responsable del tratamiento' : 'Data Controller'}<br />
                                <a href="mailto:info@viralhighlight.com" className="text-brand-600 hover:underline">info@viralhighlight.com</a>
                            </p>
                            <p className="mt-3">
                                {es
                                    ? 'Nos comprometemos a responder a todas las consultas y solicitudes de derechos en un plazo máximo de 30 días naturales.'
                                    : 'We commit to responding to all inquiries and rights requests within a maximum of 30 calendar days.'}
                            </p>
                        </section>

                    </div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
