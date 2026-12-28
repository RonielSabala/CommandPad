import { BlocksList } from "@/components/blocks/BlocksList";
import { EditorSetup } from "@/components/common/codeEditor/EditorSetup";
import { demoCommand, demoVariable } from "@/components/docs/demos/demoSeeds";
import {
  DemoVariableRows,
  DemoWorkspace,
} from "@/components/docs/demos/DemoWorkspace";

/** The home page's live demo. */
export function HomeDemo() {
  return (
    <>
      <EditorSetup />
      <DemoWorkspace
        className="home-demo-workspace"
        tabs={[
          {
            variables: [
              demoVariable("user", "admin"),
              demoVariable("HOST", "192.168.1.50"),
            ],
            blocks: [
              demoCommand("ssh {user}@{HOST}"),
              demoCommand("ping {HOST}"),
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
