from aws_cdk import (
    Stack,
    aws_lambda as _lambda,
    aws_apigateway as apigw,
    aws_dynamodb as ddb,
    aws_s3 as s3,
    aws_iam as iam
)
from constructs import Construct

class FfxivHelperAiStack(Stack):
    def __init__(self, scope: Construct, construct_id: str, **kwargs):
        super().__init__(scope, construct_id, **kwargs)

        bucket = s3.Bucket(
            self, "FfxivDataBucket",
            bucket_name="ffxiv-data-bucket",
            versioned=False
        )

        table = ddb.Table(
            self, "FfxivMemoryTable",
            table_name="ffxiv-helper-memory",
            partition_key={"name": "userId", "type": ddb.AttributeType.STRING},
            sort_key={"name": "sessionId", "type": ddb.AttributeType.STRING},
            billing_mode=ddb.BillingMode.PAY_PER_REQUEST,
        )

        fn = _lambda.Function(
            self, "FfxivHelperLambda",
            runtime=_lambda.Runtime.PYTHON_3_12,
            handler="handler.main",
            code=_lambda.Code.from_asset("lambda"),
            environment={
                "TABLE_NAME": table.table_name,
                "BUCKET_NAME": bucket.bucket_name,
                "MODEL_ID": "anthropic.claude-3-haiku-20240307"
            },
        )

        bucket.grant_read(fn)
        table.grant_read_write_data(fn)

        fn.add_to_role_policy(
            iam.PolicyStatement(
                actions=["bedrock:InvokeModel"],
                resources=["*"]
            )
        )

        api = apigw.LambdaRestApi(
            self, "FfxivHelperApi",
            handler=fn,
            proxy=True
        )
