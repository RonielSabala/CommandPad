import { ImageBlockConfig } from "@/common/config";
import {
  CODE_LANGUAGE_LABEL,
  CODE_LANGUAGE_ORDER,
} from "@/common/editorConfig";
import { CodeLanguage, NoteStyle } from "@/common/enums";
import { BlocksList } from "@/components/blocks/BlocksList";
import { useLanguage, useTranslation } from "@/i18n";
import { formatFileSize } from "@/utils/format";
import { joinLines } from "@/utils/string";
import {
  demoCommand,
  demoDivider,
  demoImage,
  demoNote,
} from "../demos/demoSeeds";
import { DemoWorkspace } from "../demos/DemoWorkspace";
import { Prose } from "../Prose";

const COMMAND_LANGUAGE_NAMES = CODE_LANGUAGE_ORDER.map(
  (language) => CODE_LANGUAGE_LABEL[language],
).join(", ");

const LONG_COMMAND = joinLines([
  "echo 'Starting backup...' \\",
  "\t&& mkdir -p ./backup \\",
  "\t&& cp -r ./documents ./backup \\",
  "\t&& cp -r ./photos ./backup \\",
  "\t&& cp -r ./videos ./backup \\",
  "\t&& cp -r ./music ./backup \\",
  "\t&& cp -r ./settings ./backup \\",
  "\t&& zip -r backup.zip ./backup \\",
  "\t&& echo 'Uploading to server...' \\",
  "\t&& scp backup.zip user@server:/backups/ \\",
  "\t&& echo 'Cleaning up...' \\",
  "\t&& rm -rf ./backup \\",
  "\t&& echo 'Backup complete!'",
]);

const DEMO_PIPELINE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="180" viewBox="0 0 440 180">
  <rect x="28" y="60" width="104" height="60" rx="8" fill="#2f68c5"/>
  <rect x="168" y="60" width="104" height="60" rx="8" fill="#3b82f6"/>
  <rect x="308" y="60" width="104" height="60" rx="8" fill="#15803d"/>
  <path d="M136 90h28M276 90h28" stroke="#6b7280" stroke-width="3" stroke-linecap="round"/>
  <g fill="#eef1f6" font-family="monospace" font-size="15" text-anchor="middle">
    <text x="80" y="95">build</text>
    <text x="220" y="95">stage</text>
    <text x="360" y="95">prod</text>
  </g>
</svg>`;

const DEMO_TOPOLOGY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="180" viewBox="0 0 440 180">
  <rect x="168" y="24" width="104" height="48" rx="8" fill="#7c3aed"/>
  <rect x="28" y="112" width="104" height="48" rx="8" fill="#0e7490"/>
  <rect x="168" y="112" width="104" height="48" rx="8" fill="#0e7490"/>
  <rect x="308" y="112" width="104" height="48" rx="8" fill="#0e7490"/>
  <path d="M220 72v20M220 92H80v20M220 92h140v20M220 92v20" stroke="#6b7280" stroke-width="3" stroke-linecap="round" fill="none"/>
  <g fill="#eef1f6" font-family="monospace" font-size="15" text-anchor="middle">
    <text x="220" y="54">proxy</text>
    <text x="80" y="142">web-1</text>
    <text x="220" y="142">web-2</text>
    <text x="360" y="142">web-3</text>
  </g>
</svg>`;

const DEMO_PIPELINE_SRC = `data:image/svg+xml,${encodeURIComponent(DEMO_PIPELINE_SVG)}`;
const DEMO_TOPOLOGY_SRC = `data:image/svg+xml,${encodeURIComponent(DEMO_TOPOLOGY_SVG)}`;

export function BlocksDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.blocks.intro(t.blocks.actions)} />
      <Prose text={t.docs.blocks.info(t.info.action)} />
    </>
  );
}

export function CommandBlockDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.commandBlock.intro} />
      <Prose text={t.docs.commandBlock.parts} />
      <DemoWorkspace
        selectable={false}
        tabs={[{ blocks: [demoCommand("ls -ltr ~/Documents/reports")] }]}
      >
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.commandBlock.multiline} />
      <Prose text={t.docs.commandBlock.editorFeatures} />
      <Prose
        text={t.docs.commandBlock.language(
          COMMAND_LANGUAGE_NAMES,
          CODE_LANGUAGE_LABEL[CodeLanguage.COMMANDPAD],
        )}
      />
      <Prose text={t.docs.commandBlock.longCommands(t.command.showMoreLines)} />
      <DemoWorkspace
        selectable={false}
        tabs={[{ blocks: [demoCommand(LONG_COMMAND)] }]}
      >
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.commandBlock.variablesTeaser} />
    </>
  );
}

export function NoteBlockDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.noteBlock.intro} />
      <Prose
        text={t.docs.noteBlock.styles(
          t.note.styleLabel[NoteStyle.HEADING],
          t.note.styleLabel[NoteStyle.SUBHEADING],
          t.note.styleLabel[NoteStyle.BODY],
        )}
      />
      <Prose text={t.docs.noteBlock.markdown} />
      <Prose text={t.docs.noteBlock.markdownTable} />
      <Prose text={t.docs.noteBlock.escapes} />
      <Prose text={t.docs.noteBlock.links} />

      <DemoWorkspace
        selectable={false}
        tabs={[{ blocks: [demoNote(t.docs.demo.noteSample)] }]}
      >
        <BlocksList />
      </DemoWorkspace>

      <Prose text={t.docs.noteBlock.noNesting} />
      <Prose text={t.docs.noteBlock.wrapKeys} />
      <Prose text={t.docs.noteBlock.copy(t.blocks.copyNote)} />
      <Prose text={t.docs.noteBlock.spellcheck(t.contextMenu.spellcheck)} />

      <Prose text={t.docs.noteBlock.tables} />

      <DemoWorkspace
        selectable={false}
        tabs={[{ blocks: [demoNote(t.docs.demo.tableSample)] }]}
      >
        <BlocksList />
      </DemoWorkspace>

      <Prose text={t.docs.noteBlock.lists} />

      <DemoWorkspace
        selectable={false}
        tabs={[{ blocks: [demoNote(t.docs.demo.listSample)] }]}
      >
        <BlocksList />
      </DemoWorkspace>

      <Prose
        text={t.docs.noteBlock.folding(
          t.note.styleLabel[NoteStyle.HEADING],
          t.note.styleLabel[NoteStyle.SUBHEADING],
        )}
      />

      <DemoWorkspace
        selectable={false}
        tabs={[
          {
            blocks: [
              demoNote(t.docs.noteBlock.foldDemoHeading, NoteStyle.HEADING),
              demoCommand("mkdir backup", true),
              demoCommand("cp report.txt backup", true),
              demoNote(
                t.docs.noteBlock.foldDemoSubheading,
                NoteStyle.SUBHEADING,
              ),
              demoCommand("ls backup", true),
              demoDivider(),
              demoNote(t.docs.noteBlock.foldDemoNext, NoteStyle.HEADING),
              demoCommand("cp backup/report.txt .", true),
            ],
          },
        ]}
      >
        <BlocksList />
      </DemoWorkspace>

      <Prose text={t.docs.noteBlock.foldingExtent} />
      <Prose
        text={t.docs.noteBlock.foldingSubheadings(t.blocks.collapseSubheadings)}
      />
      <Prose text={t.docs.noteBlock.pinnedHeadings} />
    </>
  );
}

export function ImageBlockDocs() {
  const t = useTranslation();
  const language = useLanguage();
  const limit = formatFileSize(ImageBlockConfig.MAX_BYTES, language);

  return (
    <>
      <Prose text={t.docs.imageBlock.intro} />
      <Prose text={t.docs.imageBlock.ways(t.image.choose)} />
      <Prose
        text={t.docs.imageBlock.demoHint(
          t.image.viewFullscreen,
          t.image.download,
          t.image.replace,
          t.image.remove,
        )}
      />
      <DemoWorkspace
        selectable={false}
        tabs={[
          {
            blocks: [
              demoImage(DEMO_PIPELINE_SRC, "pipeline.svg"),
              demoImage(DEMO_TOPOLOGY_SRC, "topology.svg"),
              demoImage(""),
            ],
          },
        ]}
      >
        <BlocksList />
      </DemoWorkspace>
      <Prose text={t.docs.imageBlock.attachedVsLinked(limit)} />
      <Prose text={t.docs.imageBlock.sizing} />
      <Prose text={t.docs.imageBlock.slideshow} />
    </>
  );
}

export function DividerBlockDocs() {
  const t = useTranslation();

  return (
    <>
      <Prose text={t.docs.dividerBlock.intro} />
      <DemoWorkspace
        selectable={false}
        tabs={[
          { blocks: [demoNote(t.docs.dividerBlock.demoNote), demoDivider()] },
        ]}
      >
        <BlocksList />
      </DemoWorkspace>
    </>
  );
}
