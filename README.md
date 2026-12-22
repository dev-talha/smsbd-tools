# sms.bd Smart Tools — Complete Suite

42 standalone tools + 1 AI Prompt Library with 18 prompt templates. The 41 additional tools extend the original Smart SMS Generator. This includes the 20-page roadmap and the additional free utility ideas.

## Quick start

1. Extract the ZIP and open `demo.html` in a modern browser. Select a tool with the Previous/Next controls. This demo has inline custom CSS and JS, but loads Bootstrap 5.3.0-alpha2 via its CDN.
2. Alternatively, open `index.html` to browse grouped links to 43 individual previews in `previews/`. Keep the directory structure intact.
3. For production, use the editable body-only fragments in `sections/`; `tools-index.html` is the optional body-only tools directory.

## CMS installation

Load Bootstrap 5.3.0-alpha2 once. If it is already installed, do not reload it. Add the following assets after the site CSS and load the scripts in this order (adjust paths to your site):

```html
<link rel="stylesheet" href="/assets/css/smsbd-tools.css">
<link rel="stylesheet" href="/assets/css/smsbd-suite.css">
<script src="/assets/js/smsbd-tools.js" defer></script>
<script src="/assets/js/smsbd-suite.js" defer></script>
```

Paste one section fragment into each relevant CMS page. All CSS is scoped under `.sbd-tools`; no website header, navigation, footer, inline scripts, Bootstrap JavaScript, jQuery, backend, database or AI model is needed for the tool fragments. If your CMS loads a section dynamically, call `window.SmsBdSmartTools.init()` after inserting it. Use each fragment once per page (unique IDs).

## Published business configuration (reviewed 2026-12-22)

* Package rates, in paisa, are centrally configured in `assets/smsbd-tools.js` (`PACKAGES`). Update its rates, related pricing labels and date notes together.
* Basic: BDT 1,500 minimum recharge, 0.40 regular / 0.64 branded, 6 months. Standard: 10,000, 0.38 / 0.62, 6 months. Business: 22,000, 0.35 / 0.60, 1 year. Enterprise: 50,000, 0.33 / 0.56, 1 year. Platinum: 90,000, 0.31 / 0.55, 1 year.
* Published terms require Bengali promotional, notification and marketing messages, prior required approval, promotional campaign hours 06:00–23:59, and the brand name in SMS bodies. The tools provide reminders and partial checks, not legal or content approval.
* The documented API operations are `/sendsms`, `/report/request/{id}/` and `/user/balance/`. Multiple numbers are documented only for campaign SMS, and approved `content\_id` is required for bulk SMS. The examples use placeholders and server environment variables.
* Official references: https://sms.bd/Pricing/ ; https://sms.bd/api ; https://sms.bd/Terms\_Condition/ .

## Important limitations and safeguards

* No real SMS or HTTP API calls, no browser AI models, no analytics and no server storage are implemented in these sections. Generated code may send real SMS if executed separately with valid credentials: use authorized test recipients and secure server-side key handling. Example phone numbers are format examples, not guaranteed unassigned numbers.
* Local files: CSV, TXT and JSON. XLSX first-sheet reading is implemented for modern browsers using native ZIP decompression and XML parsing (10 MB upload limit, bounded XML decompression). Full browser XLSX testing was blocked in this environment. Legacy XLS, encrypted workbooks and nonstandard ZIP variants are not supported; export to CSV as a fallback. Store phone numbers as text to retain leading zeroes.
* CSV column selection is 1-based. Header rows are optional for contact tools. For template/segmentation/report tools follow the supplied CSV headers. Output escapes spreadsheet formula prefixes for safety. Use TXT for leading-plus phone numbers.
* Number format checks do not identify active service, actual operator, ownership or consent. Sender ID heuristic is not an official registration check. Content risk/score, lexical similarity and historical estimates are rule-based, not AI predictions or approval results.
* Rates exclude taxes/other charges; final billing and account eligibility can differ. Segment estimates use GSM-7 160/153 and Unicode 70/67 encoding units, including extended GSM chars and surrogate pairs.
* Developer scaffolds are examples, not tested live against the gateway. n8n workflow imports inactive with the HTTP node disabled; review credentials, version compatibility, human review, deduplication, delivery tracking and timeout reconciliation before enabling. MCP and webhook tools provide custom draft scaffolds, not official sms.bd native endpoints.
* AI Prompt Library links open external assistant homepages. It does not automatically transmit user prompts. Do not paste actual keys, personal information or real OTPs. External AI plans, policies and availability may vary.

## Verification

* `node tests/run-tests.cjs`: 70 test groups pass, including all 41 new tool samples, original generator purposes, pricing, Unicode/GSM boundaries, contacts, API validation, scheduling and other edge cases.
* All 44 section fragments were structurally checked for unique IDs, label targets, valid fragment-only structure; all 43 preview pages exist; 18 prompts verified.
* Generated Python, PHP, shell and Node.js code examples were syntax checked (GET and POST); AI agent and MCP Python scaffolds syntax checked. Java and C# examples were not compiled.
* Browser navigation was blocked by the environment administrator for local file and localhost previews; exact Bootstrap CDN fetch was also unavailable. Full responsive visual, clipboard, upload/download, XLSX and n8n import tests are not claimed. Verify these in your own staging site before publishing.

## Page inventory

|#|Tool|Suggested URL|HTML file|
|-:|-|-|-|
|01|Smart SMS Generator|`/tools/sms-generator/`|`sections/smart-sms-generator.html`|
|02|AI Prompt Library|`/tools/ai-prompts/`|`sections/ai-prompt-library.html`|
|03|Smart SMS Character Counter|`/tools/sms-character-counter/`|`sections/sms-character-counter.html`|
|04|SMS Cost Calculator \& Package Advisor|`/tools/sms-cost-calculator/`|`sections/sms-cost-calculator.html`|
|05|Smart SMS Content Analyzer|`/tools/sms-content-analyzer/`|`sections/sms-content-analyzer.html`|
|06|Smart SMS Length Optimizer|`/tools/sms-length-optimizer/`|`sections/sms-length-optimizer.html`|
|07|Bulk Phone Number Cleaner \& Validator|`/tools/bulk-phone-number-cleaner/`|`sections/bulk-phone-number-cleaner.html`|
|08|Phone Number Formatter|`/tools/phone-number-formatter/`|`sections/phone-number-formatter.html`|
|09|SMS Mobile Preview Simulator|`/tools/sms-mobile-preview/`|`sections/sms-mobile-preview.html`|
|10|OTP SMS Template Generator|`/tools/otp-sms-template-generator/`|`sections/otp-sms-template-generator.html`|
|11|SMS Spam \& Content Risk Checker|`/tools/sms-spam-checker/`|`sections/sms-spam-checker.html`|
|12|SMS Campaign Planner|`/tools/sms-campaign-planner/`|`sections/sms-campaign-planner.html`|
|13|SMS Campaign Readiness Checker|`/tools/sms-campaign-readiness-checker/`|`sections/sms-campaign-readiness-checker.html`|
|14|SMS Marketing ROI Calculator|`/tools/sms-marketing-roi-calculator/`|`sections/sms-marketing-roi-calculator.html`|
|15|SMS API Code Generator|`/tools/sms-api-code-generator/`|`sections/sms-api-code-generator.html`|
|16|SMS API Request Builder|`/tools/sms-api-request-builder/`|`sections/sms-api-request-builder.html`|
|17|SMS API Error Code Finder|`/tools/sms-api-error-code-finder/`|`sections/sms-api-error-code-finder.html`|
|18|SMS Delivery Report Analyzer|`/tools/sms-delivery-report-analyzer/`|`sections/sms-delivery-report-analyzer.html`|
|19|n8n SMS Workflow Generator|`/tools/n8n-sms-workflow-generator/`|`sections/n8n-sms-workflow-generator.html`|
|20|AI Agent Integration Code Builder|`/tools/ai-agent-integration-code-builder/`|`sections/ai-agent-integration-code-builder.html`|
|21|Phone Number Validator|`/tools/phone-number-validator/`|`sections/phone-number-validator.html`|
|22|Bulk SMS Cost Estimator|`/tools/bulk-sms-cost-estimator/`|`sections/bulk-sms-cost-estimator.html`|
|23|SMS Unicode Detector|`/tools/sms-unicode-detector/`|`sections/sms-unicode-detector.html`|
|24|SMS Sender ID Validator|`/tools/sms-sender-id-validator/`|`sections/sms-sender-id-validator.html`|
|25|SMS Link Analyzer|`/tools/sms-link-analyzer/`|`sections/sms-link-analyzer.html`|
|26|Personalized SMS Generator|`/tools/personalized-sms-generator/`|`sections/personalized-sms-generator.html`|
|27|SMS Template Builder|`/tools/sms-template-builder/`|`sections/sms-template-builder.html`|
|28|Smart Audience Segment Builder|`/tools/smart-audience-segment-builder/`|`sections/smart-audience-segment-builder.html`|
|29|SMS Schedule Planner|`/tools/sms-schedule-planner/`|`sections/sms-schedule-planner.html`|
|30|SMS Campaign A/B Test Planner|`/tools/sms-campaign-ab-test-planner/`|`sections/sms-campaign-ab-test-planner.html`|
|31|Bangla SMS Template Generator|`/tools/bangla-sms-template-generator/`|`sections/bangla-sms-template-generator.html`|
|32|SMS CTA Generator|`/tools/sms-cta-generator/`|`sections/sms-cta-generator.html`|
|33|SMS Budget Planner|`/tools/sms-budget-planner/`|`sections/sms-budget-planner.html`|
|34|SMS Contact CSV Generator|`/tools/sms-contact-csv-generator/`|`sections/sms-contact-csv-generator.html`|
|35|SMS API Response Analyzer|`/tools/sms-api-response-analyzer/`|`sections/sms-api-response-analyzer.html`|
|36|JSON Formatter \& Validator|`/tools/json-formatter-validator/`|`sections/json-formatter-validator.html`|
|37|URL Encoder \& Decoder|`/tools/url-encoder-decoder/`|`sections/url-encoder-decoder.html`|
|38|SMS Webhook Payload Simulator|`/tools/sms-webhook-payload-simulator/`|`sections/sms-webhook-payload-simulator.html`|
|39|MCP Configuration Generator|`/tools/mcp-configuration-generator/`|`sections/mcp-configuration-generator.html`|
|40|Similar SMS Finder|`/tools/similar-sms-finder/`|`sections/similar-sms-finder.html`|
|41|Contact Name Similarity Checker|`/tools/contact-name-similarity-checker/`|`sections/contact-name-similarity-checker.html`|
|42|SMS Performance Estimator|`/tools/sms-performance-estimator/`|`sections/sms-performance-estimator.html`|
|43|Smart SMS Phrase Suggestions|`/tools/sms-phrase-suggestions/`|`sections/sms-phrase-suggestions.html`|



