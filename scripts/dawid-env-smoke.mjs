import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadConfig } from "../dist/config.js";
import { productHome } from "../dist/productRuntime.js";
import { profileDir } from "../dist/profileStore.js";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(),"dawid-native-env-"));
const root = path.join(tmp,"workspace");
const oldRoot = path.join(tmp,"codexpro-workspace");
fs.mkdirSync(root); fs.mkdirSync(oldRoot);
const previous = {...process.env};
try {
  process.env.DAWID_PRODUCT="1";
  process.env.DAWID_ROOT=root;
  process.env.DAWID_PORT="19199";
  process.env.DAWID_HOME=path.join(tmp,"dawid-home");
  process.env.CODEXPRO_ROOT=oldRoot;
  process.env.CODEXPRO_PORT="18787";
  process.env.CODEXPRO_HOME=path.join(tmp,"codexpro-home");
  const config=loadConfig([]);
  assert.equal(config.defaultRoot,fs.realpathSync.native(root));
  assert.equal(config.port,19199);
  assert.equal(productHome(),path.resolve(process.env.DAWID_HOME));
  assert.equal(profileDir(),path.join(productHome(),"profiles"));
  assert.equal(config.operationDir,path.join(productHome(),"operations"));
  assert.equal(config.jobDir,path.join(productHome(),"jobs"));
  assert.equal(config.goalDir,path.join(productHome(),"goals"));
  assert.equal(config.projectTrustDir,path.join(productHome(),"trust"));
  delete process.env.DAWID_PORT;
  const withoutOverride=loadConfig([]);
  assert.equal(withoutOverride.port,8799,"Dawid did not keep its own default port");
  console.log("Dawid native DAWID_* config and data separation smoke passed");
} finally {
  process.env=previous;
  fs.rmSync(tmp,{recursive:true,force:true,maxRetries:8,retryDelay:120});
}
