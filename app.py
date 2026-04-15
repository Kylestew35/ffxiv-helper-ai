#!/usr/bin/env python3
import aws_cdk as cdk
from ffxiv_helper_ai.ffxiv_helper_ai_stack import FfxivHelperAiStack

app = cdk.App()
FfxivHelperAiStack(app, "FfxivHelperAiStack")
app.synth()
