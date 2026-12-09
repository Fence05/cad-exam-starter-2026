/* eslint-disable import/extensions, import/no-absolute-path */
import { DynamoDBStreamHandler } from "aws-lambda";
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: DynamoDBStreamHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));


  for (const record of event.Records) {
    if (record.eventName === "INSERT" && record.dynamodb?.NewImage) {

      const dynamodbFormatItem = record.dynamodb.NewImage;
      const order = unmarshall(dynamodbFormatItem as any) as Order;



      await ddbDocClient.send(
        new UpdateCommand({
          TableName: process.env.TABLE_NAME,
          Key: { id: order.detail.eventId },
          UpdateExpression: "ADD ticketsSold :quantity",
          ExpressionAttributeValues: {
            ":quantity": order.detail.quantity,
          },
        })
      );
    }
  }
};
// https://dynobase.dev/dynamodb-streams/
// https://docs.aws.amazon.com/cdk/api/v2/docs/aws-cdk-lib.aws_sns_subscriptions-readme.html