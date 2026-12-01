<?php
/** The public home page, for someone signed out. @var array $site @var list<array> $plans @var string $currency */
$v = \App\Core\View::current();
$brand = $v->branding()->get();
$headline = $site['headline'] !== '' ? $site['headline'] : 'Run every test, mark and result in one place';
$highlight = $site['highlight'] !== '' ? $site['highlight'] : ($site['headline'] === '' ? 'in one place' : '');
// The highlighted words, in the accent colour, when they are part of the headline.
$h1 = $highlight !== '' && str_contains($headline, $highlight)
    ? str_replace(e($highlight), '<span class="site-accent">' . e($highlight) . '</span>', e($headline))
    : e($headline);
// The questions the drawing of a sitting plays through, one after another: different kinds of
// question, subjects and tests, each answered as a candidate would. The first is drawn here (and
// is all a page without scripts, or a person who asked for less motion, sees); motion.js plays
// the rest from the list. right: the choices picked, or for "order" the choices in their order.
$scenes = [
    ['test' => 'Module test', 'n' => 8, 'of' => 20, 'clock' => 1456, 'kind' => 'Choose one', 'type' => 'pick', 'side' => 'Class average', 'bars' => [4, 7, 5, 9, 7],
        'q' => 'Which layer of the OSI model decides the path a packet takes?', 'choices' => ['Physical', 'Network', 'Session', 'Presentation'], 'right' => [1]],
    ['test' => 'Mock exam', 'n' => 14, 'of' => 40, 'clock' => 2710, 'kind' => 'Choose two', 'type' => 'pick', 'side' => 'Scores so far', 'bars' => [6, 5, 8, 7, 9],
        'q' => 'Which two of these are private IPv4 address ranges?', 'choices' => ['10.0.0.0/8', '8.8.8.0/24', '192.168.0.0/16', '100.64.0.0/10'], 'right' => [0, 2]],
    ['test' => 'Weekly quiz', 'n' => 3, 'of' => 10, 'clock' => 412, 'kind' => 'True or false', 'type' => 'pick', 'side' => 'Class average', 'bars' => [8, 6, 9, 7, 8],
        'q' => 'Mitochondria produce most of the energy a cell uses.', 'choices' => ['True', 'False'], 'right' => [0]],
    ['test' => 'End of term exam', 'n' => 21, 'of' => 30, 'clock' => 3318, 'kind' => 'Type the answer', 'type' => 'type', 'side' => 'Marked as you go', 'bars' => [5, 6, 4, 7, 8],
        'q' => 'Which port does HTTPS use unless told otherwise?', 'answer' => '443'],
    ['test' => 'Practical test', 'n' => 5, 'of' => 12, 'clock' => 905, 'kind' => 'Put in order', 'type' => 'order', 'side' => 'Pass rate', 'bars' => [3, 5, 6, 8, 9],
        'q' => 'Put the steps of opening a TCP connection in order.', 'choices' => ['ACK', 'SYN', 'SYN-ACK'], 'right' => [1, 2, 0]],
    ['test' => 'Module test', 'n' => 11, 'of' => 25, 'clock' => 1622, 'kind' => 'Choose one', 'type' => 'pick', 'side' => 'Class average', 'bars' => [7, 4, 6, 8, 5],
        'q' => 'Which statement shows what a business owns and owes on one day?', 'choices' => ['Cash flow statement', 'Income statement', 'Balance sheet', 'Budget'], 'right' => [2]],
];
$first = $scenes[0];
$dotsOf = static fn(array $sc): array => [min(20, $sc['of']), (int) max(1, round($sc['n'] / $sc['of'] * min(20, $sc['of'])))];
[$dotCount, $dotNow] = $dotsOf($first);
$features = [
    ['collection', 'Question banks', 'Write questions, have them reviewed and approved, and keep every version. Bring in hundreds at once from a spreadsheet or Aiken text.'],
    ['stopwatch', 'Invigilated sittings', 'A clock kept by the server, invigilators who can pause, extend and message, and answers kept on the device when the connection drops.'],
    ['bar-chart', 'Results and reports', 'Publish results when they are ready. See how each topic, class and student did, and download CSV and PDF reports.'],
    ['journal-text', 'Courses and gradebook', 'Notices, materials and assignments marked with a rubric, all adding up in a weighted gradebook for each class.'],
    ['patch-check', 'Transcripts and credentials', 'Issue numbered transcripts and signed credentials that anyone can check with a link.'],
    ['people', 'Students and enrolment', 'Import a class list, hand out an enrolment code, and keep each student\'s programmes and modules on record.'],
];
$steps = [
    ['Build your question banks', 'Add questions by hand or import them. Reviewers approve them before they are used.'],
    ['Run the assessment', 'Assign it to a class, open it at the set time and watch the sitting live.'],
    ['Publish and certify', 'Mark written answers, publish results and issue transcripts and credentials.'],
];
$points = [
    ['wallet2', 'Pay locally', 'Plans in ' . $currency . ', paid by mobile money, bank transfer or cash against an invoice.'],
    ['wifi-off', 'Ready for weak connections', 'Answers are kept on the candidate\'s device until the server has them.'],
    ['box-arrow-down', 'Your data stays yours', 'Download everything your institution holds as one file, at any time.'],
    ['shield-lock', 'Safe by design', 'Two-step sign-in, roles for every member of staff, and a history of every change.'],
];
$faq = [
    ['Who is it for?', 'Colleges, training centres and anyone who runs tests for a class: from a short course with one test to a programme with many modules.'],
    ['Do students need to install anything?', 'No. Students sit tests in their web browser, on a computer or a phone.'],
    ['What if the internet goes down during a test?', 'The student carries on answering. Answers are kept on their device and sent when the connection comes back, and the clock is kept by the server, so it is the same for everyone.'],
    ['How do we pay?', 'We send an invoice in ' . $currency . '. Pay by mobile money, bank transfer or cash, then tell us the transaction reference on your billing page.'],
    ['Can we take our data with us?', 'Yes. Your institution\'s owner can download all of its records and files as one ZIP of spreadsheets at any time.'],
];
?>
<section class="site-hero">
    <div class="site-container site-hero-inner">
        <span class="site-eyebrow"><?= e($site['eyebrow'] !== '' ? $site['eyebrow'] : 'For colleges and training providers') ?></span>
        <h1 class="site-title"><?= $h1 ?></h1>
        <p class="site-lead"><?= e($site['intro'] !== '' ? $site['intro'] : 'Question banks, invigilated tests, results, courses and certificates for institutions that assess their students.') ?></p>
        <div class="site-actions">
            <a class="btn btn-primary btn-lg" href="<?= e(url('/contact')) ?>">Ask for a demonstration<?= icon('arrow-right') ?></a>
            <?php if ($plans !== []): ?><a class="btn btn-lg site-btn-outline" href="<?= e(url('/pricing')) ?>">See pricing</a><?php endif; ?>
        </div>

        <div class="site-preview-wrap"><div class="site-preview site-preview-frame" aria-hidden="true" data-preview data-preview-scenes="<?= e((string) json_encode($scenes, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) ?>">
            <div class="site-preview-bar"><span></span><span></span><span></span><em><span data-preview-test><?= e($first['test']) ?></span> · Question <b data-preview-number><?= $first['n'] ?></b> of <span data-preview-of><?= $first['of'] ?></span></em></div>
            <div class="site-preview-body">
                <div class="site-preview-main">
                    <div class="site-preview-row"><strong class="site-preview-kind" data-preview-kind><?= e($first['kind']) ?></strong><span class="site-preview-timer"><?= icon('stopwatch') ?><span data-preview-clock><?= sprintf('%d:%02d', intdiv($first['clock'], 60), $first['clock'] % 60) ?></span></span></div>
                    <div class="site-preview-scene" data-preview-scene>
                        <p data-preview-question><?= e($first['q']) ?></p>
                        <ul data-preview-answer>
                            <?php foreach ($first['choices'] as $i => $choice): ?>
                                <li class="<?= in_array($i, $first['right'], true) ? 'is-picked' : '' ?>"><?= icon('check-circle-fill') ?><?= e($choice) ?></li>
                            <?php endforeach; ?>
                        </ul>
                    </div>
                    <div class="site-preview-dots" data-preview-dots><?php for ($n = 1; $n <= $dotCount; $n++): ?><i class="<?= $n < $dotNow ? 'is-done' : ($n === $dotNow ? 'is-now' : '') ?>"></i><?php endfor; ?></div>
                </div>
                <div class="site-preview-side">
                    <div class="site-preview-card"><span>Saved</span><strong><?= icon('cloud-check') ?><span data-preview-saved>All answers</span></strong></div>
                    <div class="site-preview-card"><span data-preview-side><?= e($first['side']) ?></span><div class="site-preview-bars" data-preview-bars><?php foreach ($first['bars'] as $b): ?><i class="is-h<?= (int) $b ?>"></i><?php endforeach; ?></div></div>
                </div>
            </div>
        </div></div>
    </div>
</section>

<section class="site-section" id="features">
    <div class="site-container">
        <div class="site-section-head" data-reveal>
            <span class="site-eyebrow">What you get</span>
            <h2>Everything an assessment needs, from the first question to the certificate</h2>
        </div>
        <div class="site-feature-grid" data-reveal>
            <?php foreach ($features as [$iconName, $name, $line]): ?>
                <div class="site-feature"><span class="site-feature-icon"><?= icon($iconName) ?></span><h3><?= e($name) ?></h3><p><?= e($line) ?></p></div>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<section class="site-section site-section--alt" id="how-it-works">
    <div class="site-container">
        <div class="site-section-head" data-reveal>
            <span class="site-eyebrow">How it works</span>
            <h2>Three steps to your next assessment</h2>
        </div>
        <ol class="site-steps" data-reveal>
            <?php foreach ($steps as $n => [$name, $line]): ?>
                <li><span class="site-step-number"><?= $n + 1 ?></span><h3><?= e($name) ?></h3><p><?= e($line) ?></p></li>
            <?php endforeach; ?>
        </ol>
        <div class="site-points">
            <?php foreach ($points as $k => [$iconName, $name, $line]): ?>
                <div class="site-point" data-reveal="<?= $k + 1 ?>"><?= icon($iconName) ?><div><strong><?= e($name) ?></strong><p><?= e($line) ?></p></div></div>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<?php if ($plans !== []): ?>
<section class="site-section" id="pricing">
    <div class="site-container">
        <div class="site-section-head" data-reveal>
            <span class="site-eyebrow">Pricing</span>
            <h2>Plans that grow with your <span class="site-accent">institution</span></h2>
            <p>Plans are sized by how many students and staff you have at once.</p>
        </div>
        <?= $v->partial('site/_pricing', ['plans' => $plans, 'currency' => $currency]) ?>
    </div>
</section>
<?php endif; ?>

<section class="site-section<?= $plans !== [] ? ' site-section--alt' : '' ?>" id="questions">
    <div class="site-container site-narrow">
        <div class="site-section-head" data-reveal>
            <span class="site-eyebrow">Questions</span>
            <h2>Asked often</h2>
        </div>
        <div class="site-faq" data-reveal>
            <?php foreach ($faq as [$q, $a]): ?><details><summary><?= e($q) ?><?= icon('plus-lg') ?></summary><p><?= e($a) ?></p></details><?php endforeach; ?>
        </div>
    </div>
</section>

<section class="site-cta">
    <div class="site-container"><div class="site-cta-inner" data-reveal>
        <h2>Ready to run your next assessment on <?= e($brand['name']) ?>?</h2>
        <p>Tell us about your institution and we will set you up and show you around.</p>
        <div class="site-actions"><a class="btn btn-primary btn-lg" href="<?= e(url('/contact')) ?>">Ask for a demonstration<?= icon('arrow-right') ?></a></div>
    </div></div>
</section>
