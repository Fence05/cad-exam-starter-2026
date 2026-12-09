/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  await Promise.all(event.Records.map(async (record) => {
    const eventData: Event = JSON.parse(record.Sns.Message);
    const venueType = record.Sns.MessageAttributes.venue_type.Value;
    const eventType = record.Sns.MessageAttributes.event_type.Value;

    if (venueType !== "Arena" && venueType !== "Theatre" && venueType !== "OpenAir") {
      console.error(`Invalid venue type: ${venueType}`);
      return;
    }

    if (eventType !== "Concert" && eventType !== "Comedy" && eventType !== "Sport") {
      console.error(`Invalid event type: ${eventType}`);
      return;
    }

    if (eventType === "Sport" && venueType === "Theatre") {
      throw new Error("Sport events cannot be held in a Theatre venue");
    }

    const item: DBEventItem = {
      ...eventData,
      venueType,
      eventType,
    };

    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: item,
      })
    );
  }));
};
