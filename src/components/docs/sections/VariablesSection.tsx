import { DocsSectionId } from "@/common/constants/docs";
import { SortDirection, VaultPrompt } from "@/common/enums";
import { BlocksList } from "@/components/blocks/BlocksList";
import { useTranslation } from "@/i18n";

import { demoCommand, demoVariable } from "../demos/demoSeeds";
import { DemoVariableRows, DemoWorkspace } from "../demos/DemoWorkspace";
import { Prose } from "../Prose";

export function VariablesDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variables.why} />
      <Prose text={t.docs.variables.intro} />
      <Prose text={t.docs.variables.usage} />
      <Prose text={t.docs.variables.demoHint(t.variables.actions)} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("server", "192.168.1.50")],
            blocks: [
              demoCommand("ping {server}"),
              demoCommand("ssh admin@{server}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variables.hover(t.command.editVariable)} />
      <Prose text={t.docs.variables.extract(t.command.extractVariable)} />
      <Prose text={t.docs.variables.inline(t.command.inlineVariable)} />
      <Prose
        text={t.docs.variables.inlineAll(t.variables.inlineReferences(1))}
      />
      <Prose text={t.docs.variables.constants} />
      <Prose text={t.docs.variables.constantsDemoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("endpoint", "health"),
              demoVariable("API_URL", "https://api.example.com"),
            ],
            blocks: [demoCommand("curl {API_URL}/{endpoint}")],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose
        text={t.docs.variables.enums(
          t.variables.enumLabel,
          t.variables.newRowLabel,
          t.variables.editOption,
          t.variables.duplicateOption,
          t.variables.copyOption,
          t.variables.moveOptionToTop,
          t.variables.moveOptionToBottom,
          t.variables.removeOption,
          t.variables.sortOptions[SortDirection.ASC],
          t.variables.sortOptions[SortDirection.DESC],
          t.variables.removeOtherOptions,
        )}
      />
      <Prose text={t.docs.variables.enumsDemoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              {
                ...demoVariable("env", "staging"),
                options: ["dev", "staging", "prod"],
              },
            ],
            blocks: [demoCommand("kubectl --context {env} get pods")],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variables.clearValues(t.variables.clearValues(2))} />
      <Prose text={t.docs.variables.unresolved} />
      <Prose text={t.docs.variables.tooltip} />
      <Prose text={t.docs.variables.split} />
    </>
  );
}

export function SecretVariablesDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose
        text={t.docs.secretVariables.intro(
          t.variables.actions,
          t.variables.mask(1),
        )}
      />
      <Prose text={t.docs.secretVariables.copyNote} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("password", "s3cr3t-value", true)],
            blocks: [
              demoCommand("zip -r -P {password} backup.zip ~/Documents"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
    </>
  );
}

export function SecretEncryptionDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.secretEncryption.intro} />
      <Prose
        text={t.docs.secretEncryption.passphrase(
          t.vaultModal.submit[VaultPrompt.CREATE],
        )}
      />
      <Prose text={t.docs.secretEncryption.covered} />
      <Prose text={t.docs.secretEncryption.unlocking} />
      <Prose text={t.docs.secretEncryption.importing(t.vaultModal.skipAll)} />
      <Prose
        text={t.docs.secretEncryption.changing(
          t.vaultModal.title[VaultPrompt.CHANGE],
        )}
      />
      <Prose text={t.docs.secretEncryption.markdownWarning} />
    </>
  );
}

export function VariableReferencesDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableReferences.intro} />
      <Prose text={t.docs.variableReferences.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("HOST", "api.example.com"),
              demoVariable("BASE_URL", "https://{HOST}/api"),
            ],
            blocks: [demoCommand("curl {BASE_URL}/health")],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableReferences.shades} />
      <Prose text={t.docs.variableReferences.shadesDemoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("NAME", "api"),
              demoVariable("SERVICE", "svc-{NAME}"),
              demoVariable("HOST", "{SERVICE}.example.com"),
            ],
            blocks: [demoCommand("curl https://{HOST}/health")],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose
        text={t.docs.variableReferences.shadesHover(
          t.command.goToDefinition,
          t.command.editVariable,
          t.tabs.defineVariable,
          t.common.back,
          t.docs.toc[DocsSectionId.TRACING_NESTED_VALUES],
        )}
      />
      <Prose text={t.docs.variableReferences.shadesUnresolved} />
      <Prose text={t.docs.variableReferences.shadesUnresolvedDemoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("REGION", "eu-west-1"),
              demoVariable("BUCKET", "backups-{REGIN}"),
            ],
            blocks: [demoCommand("aws s3 ls s3://{BUCKET}/nightly")],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableReferences.circular} />
    </>
  );
}

export function ParameterizedPlaceholdersDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.parameterizedPlaceholders.intro} />
      <Prose text={t.docs.parameterizedPlaceholders.fill} />
      <Prose text={t.docs.parameterizedPlaceholders.seeExample} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("PROJECT", "projects/{;name}/src")],
            blocks: [demoCommand("cd {PROJECT;name=commandpad}")],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose
        text={t.docs.parameterizedPlaceholders.unfilled(t.command.fillBlank)}
      />
      <Prose text={t.docs.parameterizedPlaceholders.multiple} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("GREETING", t.docs.demo.greetingTemplate)],
            blocks: [
              demoCommand('echo "{GREETING;name=Sam;place=CommandPad}"'),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.parameterizedPlaceholders.nested} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("project", "commandpad"),
              demoVariable("FOLDER", "~/Projects/{;name}"),
            ],
            blocks: [
              demoCommand("cd {FOLDER;name={project}}"),
              demoCommand("git clone https://github.com/user/{project}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.parameterizedPlaceholders.chained} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("LOG_DIR", "/var/log/{;service}"),
              demoVariable(
                "LOG_FILE",
                "{LOG_DIR;service={;service}}/current.log",
              ),
            ],
            blocks: [
              demoCommand("tail -f {LOG_FILE;service=api}"),
              demoCommand("cd {LOG_DIR;service=web}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
    </>
  );
}

export function VariableOperationsDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableOperations.intro} />
      <Prose text={t.docs.variableOperations.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("PROJECT", "My Photo Backup")],
            blocks: [
              demoCommand('echo "{PROJECT}"'),
              demoCommand("mkdir {PROJECT|kebabcase}"),
              demoCommand('echo "{PROJECT|kebabcase|uppercase}"'),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableOperations.signatures} />
      <Prose text={t.docs.variableOperations.hover} />
      <Prose text={t.docs.variableOperations.chaining} />
    </>
  );
}

export function VariableSlicingDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableSlicing.intro} />
      <Prose text={t.docs.variableSlicing.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable(
                "commit",
                "9f2c1ab4d5e6f7890abcdef1234567890abcdef1",
              ),
            ],
            blocks: [
              demoCommand("git checkout {commit}"),
              demoCommand("git tag release-{commit|slice(;7)}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableSlicing.howItWorks} />
      <Prose text={t.docs.variableSlicing.positionsHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("date", "2026-07-31")],
            blocks: [
              demoCommand("echo {date|slice(;4)}"),
              demoCommand("echo {date|slice(5;7)}"),
              demoCommand("echo {date|slice(-2;)}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableSlicing.step} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("VERSION", "1.4.2")],
            blocks: [
              demoCommand(
                "zip -r backup-v{VERSION|slice(;;2)}.zip ~/Documents",
              ),
              demoCommand("echo {VERSION|slice(;;-1)}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableSlicing.math} />
      <Prose text={t.docs.variableSlicing.invalid} />
      <Prose text={t.docs.variableSlicing.python} />
    </>
  );
}

export function VariableLenDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableLen.intro} />
      <Prose text={t.docs.variableLen.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("message", t.docs.demo.commitSubject)],
            blocks: [
              demoCommand('git commit -m "{message}"'),
              demoCommand(t.docs.demo.commitLengthCommand),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableLen.chaining} />
    </>
  );
}

export function VariableCountDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableCount.intro} />
      <Prose text={t.docs.variableCount.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("PATH", "/var/log/app/errors.log")],
            blocks: [
              demoCommand('echo "{PATH} is {PATH|count(/)} levels deep"'),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
    </>
  );
}

export function VariableKeyDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableKey.intro} />
      <Prose text={t.docs.variableKey.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("PORT", "8080")],
            blocks: [demoCommand('echo "{PORT|key}={PORT}"')],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableKey.chaining} />
    </>
  );
}

export function VariableHashDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableHash.intro} />
      <Prose text={t.docs.variableHash.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("CONFIG", "replicas=3 region=eu-west-1")],
            blocks: [
              demoCommand('echo "{CONFIG|hash}"'),
              demoCommand("docker tag app app:{CONFIG|hash|slice(;12)}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
    </>
  );
}

export function VariableCaseDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableCase.intro} />
      <Prose text={t.docs.variableCase.table} />
      <Prose text={t.docs.variableCase.rebuild} />
      <Prose text={t.docs.variableCase.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("PROJECT", t.docs.demo.projectName)],
            blocks: [
              demoCommand("mkdir {PROJECT|snakecase}"),
              demoCommand('echo "{PROJECT|title}"'),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableCase.renameHint(t.variables.renameCase)} />
    </>
  );
}

export function VariableStripDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableStrip.intro} />
      <Prose text={t.docs.variableStrip.table} />
      <Prose text={t.docs.variableStrip.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("SITE", "https://example.com/"),
              demoVariable("FILE", t.docs.demo.reportFile),
            ],
            blocks: [
              demoCommand("ping {SITE|lstrip(https://)|rstrip(/)}"),
              demoCommand("zip {FILE|rstrip(.pdf)}.zip {FILE}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableStrip.repeats} />
      <Prose text={t.docs.variableStrip.whitespace} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("NAME", t.docs.demo.folderName)],
            blocks: [
              demoCommand('mkdir "{NAME}"'),
              demoCommand('mkdir "{NAME|strip}"'),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
    </>
  );
}

export function VariableFillDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableFill.intro} />
      <Prose text={t.docs.variableFill.table} />
      <Prose text={t.docs.variableFill.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("STATUS", "OK")],
            blocks: [demoCommand('echo "{STATUS|fill(~; 3)}"')],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableFill.rules} />
      <Prose text={t.docs.variableFill.computedHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("SERVICE", "api-gateway")],
            blocks: [
              demoCommand(
                'echo "{SERVICE|rfill(~; 20 - {SERVICE|len})} restarted"',
              ),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableFill.justify} />
      <Prose text={t.docs.variableFill.justifyTable} />
      <Prose text={t.docs.variableFill.justifyDemoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("SERVICE", "api-gateway"),
              demoVariable("WORKER", "auth"),
            ],
            blocks: [
              demoCommand(
                [
                  'echo "{SERVICE|rfill(~; 3)} restarted"',
                  'echo "{WORKER|rfill(~; 3)} restarted"',
                  'echo "{SERVICE|ljust(~; 16)} restarted"',
                  'echo "{WORKER|ljust(~; 16)} restarted"',
                ].join("\n"),
              ),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
    </>
  );
}

export function VariableReplaceDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableReplace.intro} />
      <Prose text={t.docs.variableReplace.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("TICKET", t.docs.demo.ticketTitle)],
            blocks: [demoCommand("git checkout -b fix/{TICKET|replace( ;-)}")],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableReplace.verbatim} />
      <Prose text={t.docs.variableReplace.remove} />
      <Prose text={t.docs.variableReplace.removeDemoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("SIZE", "1,048,576")],
            blocks: [
              demoCommand("head -c {SIZE|remove(,)} disk.img > head.bin"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
    </>
  );
}

export function VariableInsertDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableInsert.intro} />
      <Prose text={t.docs.variableInsert.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("FILE", "nginx.conf")],
            blocks: [
              demoCommand("cp {FILE} {FILE|insert(-old; {FILE|index(.)})}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableInsert.rules} />
    </>
  );
}

export function PlaceholderDefaultsDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.placeholderDefaults.intro} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable(
                "LOGFILE",
                "tail -f /var/log/{;service=api}/{;service}.log",
              ),
            ],
            blocks: [
              demoCommand("{LOGFILE}"),
              demoCommand("{LOGFILE;service=web}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.placeholderDefaults.override} />
      <Prose text={t.docs.placeholderDefaults.shared} />
    </>
  );
}

export function TransformedPlaceholdersDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.transformedPlaceholders.intro} />
      <Prose text={t.docs.transformedPlaceholders.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("BRANCH", "feature/{;name|kebabcase}")],
            blocks: [
              demoCommand("git switch -c {BRANCH;name=Fix Login Retry}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
    </>
  );
}

export function UnnamedReferencesDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.unnamedReferences.intro} />
      <Prose text={t.docs.unnamedReferences.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            blocks: [demoCommand('echo "Length: {|len}"')],
          },
        ]}
      >
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.unnamedReferences.rule} />
      <Prose text={t.docs.unnamedReferences.anywhere} />
    </>
  );
}

export function VariableDateDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableDate.intro} />
      <Prose text={t.docs.variableDate.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            blocks: [demoCommand("mkdir backup-{|date()}")],
          },
        ]}
      >
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableDate.format} />
      <Prose text={t.docs.variableDate.table} />
      <Prose text={t.docs.variableDate.formatDemoHint(t.docs.demo.reset)} />
      <DemoWorkspace
        tabs={[
          {
            blocks: [demoCommand('echo "Saved at {|date(HH:mm:ss)}"')],
          },
        ]}
      >
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableDate.clock} />
    </>
  );
}

export function VariableCalcDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableCalc.intro} />
      <Prose text={t.docs.variableCalc.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [demoVariable("MINUTES", "5")],
            blocks: [demoCommand("sleep {|calc({MINUTES} * 60)}")],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableCalc.table} />
      <Prose text={t.docs.variableCalc.rules} />
      <Prose text={t.docs.variableCalc.rounding} />
      <Prose text={t.docs.variableCalc.roundingDemoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("PHOTOS", "1250"),
              demoVariable("PER_FOLDER", "400"),
            ],
            blocks: [
              demoCommand(
                'echo "{PHOTOS} photos need {|calc({PHOTOS} / {PER_FOLDER})|ceil} folders"',
              ),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableCalc.roundingTable} />
      <Prose text={t.docs.variableCalc.roundingRules} />
    </>
  );
}

export function VariableBooleanDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableBoolean.intro} />
      <Prose text={t.docs.variableBoolean.table} />
      <Prose text={t.docs.variableBoolean.matching} />
      <Prose text={t.docs.variableBoolean.matchTable} />
      <Prose text={t.docs.variableBoolean.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("PORT", "8080"),
              demoVariable("ARCHIVE", "logs.tar.gz"),
            ],
            blocks: [
              demoCommand('echo "port is a number: {PORT|isdigit}"'),
              demoCommand(
                'echo "archive is compressed: {ARCHIVE|endswith(.zip; .tar.gz)}"',
              ),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableBoolean.empty} />
    </>
  );
}

export function VariableLogicDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableLogic.table} />
      <Prose text={t.docs.variableLogic.compare} />
      <Prose text={t.docs.variableLogic.compareTable} />
      <Prose text={t.docs.variableLogic.negation} />
      <Prose text={t.docs.variableLogic.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("BRANCH", "main"),
              demoVariable("PORT", "8080"),
            ],
            blocks: [
              demoCommand(
                'echo "ready to deploy: {|AND({|EQUALS({BRANCH}; main)}; {PORT|isdigit})}"',
              ),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableLogic.booleans} />
    </>
  );
}

export function VariableConditionalDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.variableConditional.intro} />
      <Prose text={t.docs.variableConditional.table} />
      <Prose text={t.docs.variableConditional.demoHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("LEVEL", "debug"),
              demoVariable("RETRIES", "3"),
            ],
            blocks: [
              demoCommand(
                "run.sh {|IF({|EQUALSIGNORECASE({LEVEL}; debug)}; --verbose)}",
              ),
              demoCommand(
                "curl https://api.example.com {|IF({RETRIES|isdigit}; --retry {RETRIES})}",
              ),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.variableConditional.partialBranch} />
    </>
  );
}

interface TracingDemoProps {
  variables: Record<string, string>;
  command: string;
}

function TracingDemo({ variables, command }: TracingDemoProps) {
  return (
    <DemoWorkspace
      tabs={[
        {
          variables: Object.entries(variables).map(([key, value]) =>
            demoVariable(key, value),
          ),
          blocks: [demoCommand(command)],
        },
      ]}
    >
      <DemoVariableRows />
      <BlocksList />
    </DemoWorkspace>
  );
}

export function TracingNestedValuesDocs() {
  const t = useTranslation();
  const docs = t.docs.tracingNestedValues;
  const from = t.command.derivedFrom;

  return (
    <>
      <Prose text={docs.intro(from)} />
      <Prose text={docs.arrow} />
      <TracingDemo
        variables={{ USER: "ada", HOME_DIR: "/home/{USER}" }}
        command="cd {HOME_DIR}"
      />
      <Prose text={docs.blank} />
      <TracingDemo
        variables={{ DB: "shop", DUMP: "backups/{;name=all}.sql" }}
        command="pg_dump -f {DUMP;name={DB}}"
      />
      <Prose text={docs.operation(from)} />
      <TracingDemo
        variables={{
          FIRST: "Ada",
          LAST: "Lovelace",
          FULL_NAME: "{FIRST} {LAST}",
        }}
        command="sudo useradd {FULL_NAME|snakecase}"
      />
      <Prose text={docs.argument} />
      <TracingDemo
        variables={{ URL: "https://staging.example.com", STAGE: "prod" }}
        command="curl {URL|replace(staging;{STAGE})}"
      />
      <Prose text={docs.unnamed} />
      <TracingDemo
        variables={{ CORES: "8" }}
        command="make -j {|calc({CORES} + 1)}"
      />
      <Prose text={docs.nested(from)} />
      <TracingDemo
        variables={{
          CLIENT: "Acme",
          SITE: "{CLIENT} Store",
          SLUG: "{SITE|kebabcase}",
        }}
        command="createdb {SLUG|replace(-;_)}"
      />
    </>
  );
}

export function MultilineReferencesDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.multilineReferences.intro} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("date", "2026-07-31"),
              demoVariable("project", "commandpad"),
              demoVariable("ARCHIVE", "{;name}_{;year}_{;month}.zip"),
            ],
            blocks: [
              demoCommand('echo "Archiving {project} on {date}"'),
              demoCommand(
                "zip -r {\n\tARCHIVE;\n\tname = {project};\n\tyear = {date|slice(;4)};\n\tmonth = {date|slice(5;7)}\n} ~/Documents",
              ),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
    </>
  );
}

export function EscapingBracesDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.escapingBraces.intro} />
      <Prose
        text={t.docs.escapingBraces.menu(
          t.command.escapeVariable,
          t.command.unescapeVariable,
        )}
      />
      <Prose text={t.docs.escapingBraces.tryHint} />
      <DemoWorkspace
        tabs={[
          {
            variables: [
              demoVariable("user", "admin"),
              demoVariable("label", 'the "\\{user}" placeholder'),
            ],
            blocks: [
              demoCommand('echo "\\{user} = {user}"'),
              demoCommand("echo {label}"),
            ],
          },
        ]}
      >
        <DemoVariableRows />
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.escapingBraces.scope} />
    </>
  );
}
